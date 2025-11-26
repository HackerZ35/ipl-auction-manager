/**
 * AuctionController - Orchestrates the IPL auction process
 * Manages auction initialization, game loop, and state transitions
 */

import {
  AuctionState,
  Team,
  Player,
  AIStrategyProfile,
  AuctionPhase,
} from '../models/types';
import { SQUAD_RULES, TIMER_CONFIG } from '../models/constants';
import { BiddingEngine } from './BiddingEngine';
import { AIDecisionEngine } from './AIDecisionEngine';
import { SquadValidator } from './SquadValidator';

export class AuctionController {
  private biddingEngine: BiddingEngine;
  private aiEngine: AIDecisionEngine;
  private squadValidator: SquadValidator;

  constructor() {
    this.biddingEngine = new BiddingEngine();
    this.aiEngine = new AIDecisionEngine();
    this.squadValidator = new SquadValidator();
  }

  /**
   * Initialize auction with 9 teams (1 user, 8 AI)
   * Assigns unique strategy profiles to AI teams
   * Sets initial purse to 10000 Lakhs for all teams
   * Allocates RTM cards to all teams
   * 
   * @param playerPool - Array of players available for auction
   * @param userTeamName - Name for the user-controlled team (defaults to first available IPL team)
   * @param aiTeamNames - Optional array of 8 team names for AI teams
   * @returns Initial auction state
   */
  initializeAuction(
    playerPool: Player[],
    userTeamName?: string,
    aiTeamNames?: string[]
  ): AuctionState {
    // Default IPL team names
    const defaultTeamNames = [
      'Mumbai Indians',
      'Chennai Super Kings',
      'Royal Challengers Bangalore',
      'Kolkata Knight Riders',
      'Delhi Capitals',
      'Punjab Kings',
      'Rajasthan Royals',
      'Sunrisers Hyderabad',
      'Gujarat Titans',
    ];

    // Use provided user team name or default to first team
    const finalUserTeamName = userTeamName || defaultTeamNames[0];
    
    // Use provided AI team names or default to remaining teams
    const finalAITeamNames = aiTeamNames || defaultTeamNames.slice(1, 9);

    // Create user team
    const userTeam: Team = {
      id: 'team-user',
      name: finalUserTeamName,
      purse: SQUAD_RULES.INITIAL_PURSE,
      squad: [],
      rtmCardsRemaining: SQUAD_RULES.INITIAL_RTM_CARDS,
      isUserControlled: true,
    };

    // Get all AI strategy profiles
    const aiStrategies = Object.values(AIStrategyProfile);
    
    // Create 8 AI teams with unique strategy profiles and real team names
    const aiTeams: Team[] = aiStrategies.map((strategy, index) => ({
      id: `team-ai-${index + 1}`,
      name: finalAITeamNames[index] || `${strategy} Team`,
      purse: SQUAD_RULES.INITIAL_PURSE,
      squad: [],
      rtmCardsRemaining: SQUAD_RULES.INITIAL_RTM_CARDS,
      isUserControlled: false,
      strategyProfile: strategy,
    }));

    // Combine all teams
    const teams = [userTeam, ...aiTeams];

    // Initialize auction state
    const auctionState: AuctionState = {
      teams,
      currentPlayer: null,
      currentBid: 0,
      currentBidder: null,
      biddingTimerSeconds: 0,
      playerPool: [...playerPool], // Copy to avoid mutation
      soldPlayers: [],
      auctionPhase: AuctionPhase.NotStarted,
    };

    return auctionState;
  }

  /**
   * Present next player for auction
   * Starts the bidding timer and sets auction phase
   * 
   * @param state - Current auction state
   * @returns Updated auction state with player presented
   */
  presentNextPlayer(state: AuctionState): AuctionState {
    // Check if there are players remaining
    if (state.playerPool.length === 0) {
      return {
        ...state,
        auctionPhase: AuctionPhase.Completed,
      };
    }

    // Get next player from pool
    const [nextPlayer, ...remainingPlayers] = state.playerPool;

    // Clear AI valuation cache for new player
    this.aiEngine.clearValuationCache();

    // Update state with new player
    return {
      ...state,
      currentPlayer: nextPlayer,
      currentBid: nextPlayer.basePrice,
      currentBidder: null,
      biddingTimerSeconds: TIMER_CONFIG.BIDDING_DURATION_SECONDS,
      playerPool: remainingPlayers,
      auctionPhase: AuctionPhase.PlayerBidding,
    };
  }

  /**
   * Process user bid
   * 
   * @param state - Current auction state
   * @param teamId - ID of team placing bid (should be user team)
   * @returns Updated auction state
   */
  processUserBid(state: AuctionState, teamId: string): AuctionState {
    if (!state.currentPlayer) {
      throw new Error('No player currently being auctioned');
    }

    const team = state.teams.find(t => t.id === teamId);
    if (!team) {
      throw new Error(`Team with id ${teamId} not found`);
    }

    // Calculate next bid amount
    const nextBid = this.aiEngine.getNextBid(team, state.currentBid);

    // Place the bid using bidding engine
    return this.biddingEngine.placeBid(state, teamId, nextBid);
  }

  /**
   * Process AI bids for current player
   * Each AI team evaluates and potentially places a bid
   * 
   * @param state - Current auction state
   * @returns Updated auction state (may include AI bid)
   */
  processAIBids(state: AuctionState): AuctionState {
    if (!state.currentPlayer) {
      return state;
    }

    // Get all AI teams
    const aiTeams = state.teams.filter(t => !t.isUserControlled);

    // Shuffle AI teams to randomize bidding order
    const shuffledAITeams = [...aiTeams].sort(() => Math.random() - 0.5);

    // Try each AI team in random order
    for (const aiTeam of shuffledAITeams) {
      // Check if AI should bid
      if (this.aiEngine.shouldBid(aiTeam, state.currentPlayer, state.currentBid)) {
        // Get next bid amount
        const nextBid = this.aiEngine.getNextBid(aiTeam, state.currentBid);

        try {
          // Place the bid
          state = this.biddingEngine.placeBid(state, aiTeam.id, nextBid);
          // Only one AI bids per cycle
          break;
        } catch (error) {
          // If bid fails, continue to next AI team
          continue;
        }
      }
    }

    return state;
  }

  /**
   * Update purse tracking after successful bid
   * This is handled automatically by BiddingEngine.finalizePlayerSale
   * and BiddingEngine.useRTMCard, but this method provides explicit
   * purse calculation for verification
   * 
   * @param team - Team to calculate purse for
   * @param soldPlayers - Array of sold players
   * @returns Calculated remaining purse
   */
  calculateTeamPurse(team: Team, soldPlayers: { team: string; finalPrice: number }[]): number {
    // Start with initial purse
    let purse = SQUAD_RULES.INITIAL_PURSE;

    // Deduct all purchases by this team
    for (const sale of soldPlayers) {
      if (sale.team === team.id) {
        purse -= sale.finalPrice;
      }
    }

    return purse;
  }

  /**
   * Check if auction can be completed
   * Verifies all teams meet minimum squad requirements
   * 
   * @param state - Current auction state
   * @returns true if all teams meet requirements, false otherwise
   */
  canCompleteAuction(state: AuctionState): boolean {
    // Check if all teams meet minimum squad requirements
    for (const team of state.teams) {
      if (!this.squadValidator.meetsMinimumRequirements(team.squad)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Complete the auction and transition to league season
   * 
   * @param state - Current auction state
   * @returns Final auction state
   */
  completeAuction(state: AuctionState): AuctionState {
    // Verify all teams meet minimum requirements
    if (!this.canCompleteAuction(state)) {
      throw new Error('Cannot complete auction: not all teams meet minimum squad requirements');
    }

    return {
      ...state,
      auctionPhase: AuctionPhase.Completed,
      currentPlayer: null,
      currentBid: 0,
      currentBidder: null,
      biddingTimerSeconds: 0,
    };
  }

  /**
   * Decrement bidding timer
   * 
   * @param state - Current auction state
   * @returns Updated auction state with decremented timer
   */
  decrementTimer(state: AuctionState): AuctionState {
    if (state.biddingTimerSeconds <= 0) {
      return state;
    }

    return {
      ...state,
      biddingTimerSeconds: Math.max(0, state.biddingTimerSeconds - 1),
    };
  }

  /**
   * Handle timer expiration
   * Finalizes player sale when timer reaches zero
   * 
   * @param state - Current auction state
   * @returns Updated auction state with player sold
   */
  handleTimerExpiration(state: AuctionState): AuctionState {
    if (state.biddingTimerSeconds > 0) {
      return state;
    }

    // Finalize the sale
    return this.biddingEngine.finalizePlayerSale(state);
  }
}
