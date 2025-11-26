/**
 * AIDecisionEngine - AI decision logic for IPL Auction Manager
 */

import { Team, Player, AIStrategyProfile } from '../models/types';
import { BiddingEngine } from './BiddingEngine';

/**
 * Strategy behavior parameters that define how each AI profile behaves
 */
interface StrategyParameters {
  // Base multiplier for player valuation (applied to rating-based calculation)
  valuationMultiplier: number;
  // Randomness factor (0-1) - higher means more variation in valuations
  randomnessFactor: number;
  // Preference for high-rated players (0-1) - higher means stronger preference
  starPlayerPreference: number;
  // RTM usage threshold (0-1) - lower means more willing to use RTM
  rtmThreshold: number;
}

const STRATEGY_PARAMETERS: Record<AIStrategyProfile, StrategyParameters> = {
  [AIStrategyProfile.Aggressive]: {
    valuationMultiplier: 1.3,
    randomnessFactor: 0.2,
    starPlayerPreference: 0.8,
    rtmThreshold: 0.6,
  },
  [AIStrategyProfile.Conservative]: {
    valuationMultiplier: 0.8,
    randomnessFactor: 0.1,
    starPlayerPreference: 0.3,
    rtmThreshold: 0.3,
  },
  [AIStrategyProfile.Balanced]: {
    valuationMultiplier: 1.0,
    randomnessFactor: 0.15,
    starPlayerPreference: 0.5,
    rtmThreshold: 0.5,
  },
  [AIStrategyProfile.YouthFocused]: {
    valuationMultiplier: 0.9,
    randomnessFactor: 0.25,
    starPlayerPreference: 0.4,
    rtmThreshold: 0.4,
  },
  [AIStrategyProfile.StarHunter]: {
    valuationMultiplier: 1.4,
    randomnessFactor: 0.15,
    starPlayerPreference: 0.9,
    rtmThreshold: 0.7,
  },
  [AIStrategyProfile.ValueSeeker]: {
    valuationMultiplier: 0.85,
    randomnessFactor: 0.3,
    starPlayerPreference: 0.2,
    rtmThreshold: 0.35,
  },
  [AIStrategyProfile.AllRounderFocus]: {
    valuationMultiplier: 1.1,
    randomnessFactor: 0.18,
    starPlayerPreference: 0.6,
    rtmThreshold: 0.55,
  },
  [AIStrategyProfile.BowlingStrength]: {
    valuationMultiplier: 1.05,
    randomnessFactor: 0.2,
    starPlayerPreference: 0.55,
    rtmThreshold: 0.5,
  },
};

export class AIDecisionEngine {
  private biddingEngine: BiddingEngine;
  private valuationCache: Map<string, number>;

  constructor() {
    this.biddingEngine = new BiddingEngine();
    this.valuationCache = new Map();
  }

  /**
   * Clear the valuation cache (should be called when a new player is presented)
   */
  clearValuationCache(): void {
    this.valuationCache.clear();
  }

  /**
   * Get cache key for a team-player pair
   */
  private getCacheKey(teamId: string, playerId: string): string {
    return `${teamId}-${playerId}`;
  }

  /**
   * Calculate hidden valuation for a player based on rating and strategy
   * This valuation is cached per team-player pair to ensure consistency
   * 
   * @param team - AI team evaluating the player
   * @param player - Player being evaluated
   * @returns Hidden valuation in Lakhs
   */
  calculatePlayerValuation(team: Team, player: Player): number {
    if (!team.strategyProfile) {
      throw new Error('Team must have a strategy profile');
    }

    // Check cache first
    const cacheKey = this.getCacheKey(team.id, player.id);
    const cachedValuation = this.valuationCache.get(cacheKey);
    if (cachedValuation !== undefined) {
      return cachedValuation;
    }

    const params = STRATEGY_PARAMETERS[team.strategyProfile];

    // Base valuation: rating-based calculation
    // Rating range is 70-100, so we normalize and scale
    const normalizedRating = (player.rating - 70) / 30; // 0 to 1
    const baseValuation = player.basePrice + normalizedRating * 300; // Base price + up to 300 Lakhs

    // Apply strategy multiplier
    let valuation = baseValuation * params.valuationMultiplier;

    // Apply star player preference for high-rated players (rating >= 90)
    if (player.rating >= 90) {
      const starBonus = params.starPlayerPreference * 50; // Up to 50 Lakhs bonus
      valuation += starBonus;
    }

    // Add randomness based on strategy
    const randomFactor = 1 + (Math.random() - 0.5) * params.randomnessFactor * 2;
    valuation *= randomFactor;

    // Ensure valuation is positive and reasonable
    const finalValuation = Math.max(player.basePrice, Math.round(valuation));

    // Cache the valuation
    this.valuationCache.set(cacheKey, finalValuation);

    return finalValuation;
  }

  /**
   * Determine if AI should bid on current player
   * 
   * @param team - AI team making the decision
   * @param player - Player being auctioned
   * @param currentBid - Current highest bid in Lakhs
   * @returns Boolean decision whether to bid
   */
  shouldBid(team: Team, player: Player, currentBid: number): boolean {
    // Calculate hidden valuation
    const valuation = this.calculatePlayerValuation(team, player);

    // Don't bid if current bid exceeds valuation
    if (currentBid >= valuation) {
      return false;
    }

    // Calculate next bid amount
    const increment = this.biddingEngine.calculateBidIncrement(currentBid);
    const nextBid = currentBid + increment;

    // Don't bid if next bid would exceed or equal valuation
    if (nextBid > valuation) {
      return false;
    }

    // Don't bid if team doesn't have sufficient purse
    if (team.purse < nextBid) {
      return false;
    }

    // Consider squad needs - don't bid if squad is full
    if (team.squad.length >= 25) {
      return false;
    }

    // Consider overseas constraint
    if (player.isOverseas) {
      const overseasCount = team.squad.filter(p => p.isOverseas).length;
      if (overseasCount >= 8) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get next bid amount from AI
   * 
   * @param team - AI team placing the bid
   * @param currentBid - Current highest bid in Lakhs
   * @returns Next valid bid amount in Lakhs
   */
  getNextBid(team: Team, currentBid: number): number {
    const increment = this.biddingEngine.calculateBidIncrement(currentBid);
    return currentBid + increment;
  }

  /**
   * Decide whether to use RTM card
   * 
   * @param team - AI team making the decision
   * @param player - Player being auctioned
   * @param finalBid - Final bid amount in Lakhs
   * @returns Boolean decision whether to use RTM
   */
  shouldUseRTM(team: Team, player: Player, finalBid: number): boolean {
    if (!team.strategyProfile) {
      return false;
    }

    // Don't use RTM if no cards remaining
    if (team.rtmCardsRemaining <= 0) {
      return false;
    }

    // Don't use RTM if insufficient purse
    if (team.purse < finalBid) {
      return false;
    }

    // Calculate player valuation
    const valuation = this.calculatePlayerValuation(team, player);

    // Get strategy parameters
    const params = STRATEGY_PARAMETERS[team.strategyProfile];

    // Use RTM if player value justifies it
    // RTM is worth using if finalBid is below (valuation * rtmThreshold)
    const rtmWorthThreshold = valuation * params.rtmThreshold;

    return finalBid <= rtmWorthThreshold;
  }
}
