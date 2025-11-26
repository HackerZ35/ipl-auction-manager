/**
 * BiddingEngine - Core bidding logic for IPL Auction Manager
 */

import { BID_SLABS, TIMER_CONFIG } from '../models/constants';
import {
  AuctionState,
  BidValidation,
  Team,
  Player,
  SoldPlayer,
  AuctionPhase,
} from '../models/types';
import { SquadValidator } from './SquadValidator';

export class BiddingEngine {
  private squadValidator: SquadValidator;

  constructor() {
    this.squadValidator = new SquadValidator();
  }

  /**
   * Calculate the required bid increment based on current bid amount
   * Implements the four-slab increment calculation logic
   * 
   * @param currentBid - Current bid amount in Lakhs
   * @returns Required increment amount in Lakhs
   */
  calculateBidIncrement(currentBid: number): number {
    for (const slab of BID_SLABS) {
      if (currentBid >= slab.minBid && currentBid < slab.maxBid) {
        return slab.increment;
      }
    }
    // Default to highest slab increment if no match found
    return BID_SLABS[BID_SLABS.length - 1].increment;
  }

  /**
   * Validate if a bid is legal
   * 
   * @param team - Team attempting to place the bid
   * @param bidAmount - Proposed bid amount in Lakhs
   * @param currentBid - Current highest bid in Lakhs
   * @param player - Player being bid on (optional, for squad validation)
   * @returns Validation result with error reasons if invalid
   */
  validateBid(
    team: Team,
    bidAmount: number,
    currentBid: number,
    player?: Player
  ): BidValidation {
    // Calculate required increment
    const requiredIncrement = this.calculateBidIncrement(currentBid);
    const expectedBid = currentBid + requiredIncrement;

    // Check if bid increment matches current slab
    if (bidAmount !== expectedBid) {
      const formatPrice = (price: number): string => {
        if (price >= 100) {
          return `₹${(price / 100).toFixed(2)} Cr`;
        }
        return `₹${price} L`;
      };

      return {
        isValid: false,
        reason: `Invalid bid increment. Expected ${formatPrice(expectedBid)} (current: ${formatPrice(currentBid)} + increment: ${formatPrice(requiredIncrement)})`,
        requiredIncrement,
      };
    }

    // Check if team has sufficient purse
    if (team.purse < bidAmount) {
      const formatPrice = (price: number): string => {
        if (price >= 100) {
          return `₹${(price / 100).toFixed(2)} Cr`;
        }
        return `₹${price} L`;
      };

      return {
        isValid: false,
        reason: `Insufficient purse. You have ${formatPrice(team.purse)}, bid requires ${formatPrice(bidAmount)}`,
        requiredIncrement,
      };
    }

    // Check squad constraints if player is provided
    if (player) {
      const squadValidation = this.squadValidator.canAddPlayer(team.squad, player);
      if (!squadValidation.canAdd) {
        return {
          isValid: false,
          reason: squadValidation.reason || 'Cannot add player to squad',
          requiredIncrement,
        };
      }
    }

    // Check if team has minimum budget for remaining squad requirements
    const hasMinBudget = this.squadValidator.hasMinimumBudget(
      team.purse - bidAmount,
      team.squad.length + 1
    );

    if (!hasMinBudget) {
      const formatPrice = (price: number): string => {
        if (price >= 100) {
          return `₹${(price / 100).toFixed(2)} Cr`;
        }
        return `₹${price} L`;
      };

      return {
        isValid: false,
        reason: `This bid would leave insufficient budget to complete your squad. Current purse: ${formatPrice(team.purse)}`,
        requiredIncrement,
      };
    }

    return { isValid: true };
  }

  /**
   * Process a bid placement
   * 
   * @param state - Current auction state
   * @param teamId - ID of team placing the bid
   * @param amount - Bid amount in Lakhs
   * @returns Updated auction state
   */
  placeBid(state: AuctionState, teamId: string, amount: number): AuctionState {
    const team = state.teams.find(t => t.id === teamId);
    if (!team) {
      throw new Error(`Team with id ${teamId} not found`);
    }

    // Validate the bid
    const validation = this.validateBid(team, amount, state.currentBid);
    if (!validation.isValid) {
      throw new Error(validation.reason);
    }

    // Update auction state with new bid
    return {
      ...state,
      currentBid: amount,
      currentBidder: teamId,
      biddingTimerSeconds: TIMER_CONFIG.BIDDING_DURATION_SECONDS,
      auctionPhase: AuctionPhase.PlayerBidding,
    };
  }

  /**
   * Use RTM card to acquire player at highest bid
   * 
   * @param state - Current auction state
   * @param teamId - ID of team using RTM card
   * @returns Updated auction state with player awarded to RTM team
   */
  useRTMCard(state: AuctionState, teamId: string): AuctionState {
    if (!state.currentPlayer) {
      throw new Error('No player currently being auctioned');
    }

    if (!state.currentBidder || state.currentBid === 0) {
      throw new Error('No bids placed yet, cannot use RTM card');
    }

    // Find the team using RTM
    const rtmTeam = state.teams.find(t => t.id === teamId);
    if (!rtmTeam) {
      throw new Error(`Team with id ${teamId} not found`);
    }

    // Validate RTM cards remaining > 0
    if (rtmTeam.rtmCardsRemaining <= 0) {
      throw new Error('No RTM cards remaining');
    }

    // Validate team has sufficient purse
    if (rtmTeam.purse < state.currentBid) {
      throw new Error(
        `Insufficient purse for RTM. Team has ₹${rtmTeam.purse} Lakhs, bid requires ₹${state.currentBid} Lakhs`
      );
    }

    // Create sold player record with RTM flag
    const soldPlayer: SoldPlayer = {
      player: state.currentPlayer,
      team: teamId,
      finalPrice: state.currentBid,
      wasRTM: true,
    };

    // Update team: deduct purse, add player to squad, and decrement RTM cards
    const updatedTeams = state.teams.map(team => {
      if (team.id === teamId) {
        return {
          ...team,
          purse: team.purse - state.currentBid,
          squad: [...team.squad, state.currentPlayer!],
          rtmCardsRemaining: team.rtmCardsRemaining - 1,
        };
      }
      return team;
    });

    // Return updated state
    return {
      ...state,
      teams: updatedTeams,
      soldPlayers: [...state.soldPlayers, soldPlayer],
      currentPlayer: null,
      currentBid: 0,
      currentBidder: null,
      biddingTimerSeconds: 0,
      auctionPhase: AuctionPhase.PlayerSold,
    };
  }

  /**
   * Finalize player sale when timer expires
   * 
   * @param state - Current auction state
   * @returns Updated auction state with player awarded to highest bidder
   */
  finalizePlayerSale(state: AuctionState): AuctionState {
    if (!state.currentPlayer) {
      throw new Error('No player currently being auctioned');
    }

    // If no bids were placed, mark player as unsold
    if (!state.currentBidder || state.currentBid === 0) {
      return {
        ...state,
        currentPlayer: null,
        currentBid: 0,
        currentBidder: null,
        biddingTimerSeconds: 0,
        auctionPhase: AuctionPhase.PlayerUnsold,
      };
    }

    // Find the winning team
    const winningTeam = state.teams.find(t => t.id === state.currentBidder);
    if (!winningTeam) {
      throw new Error(`Winning team with id ${state.currentBidder} not found`);
    }

    // Create sold player record
    const soldPlayer: SoldPlayer = {
      player: state.currentPlayer,
      team: state.currentBidder,
      finalPrice: state.currentBid,
      wasRTM: false,
    };

    // Update team: deduct purse and add player to squad
    const updatedTeams = state.teams.map(team => {
      if (team.id === state.currentBidder) {
        return {
          ...team,
          purse: team.purse - state.currentBid,
          squad: [...team.squad, state.currentPlayer!],
        };
      }
      return team;
    });

    // Return updated state
    return {
      ...state,
      teams: updatedTeams,
      soldPlayers: [...state.soldPlayers, soldPlayer],
      currentPlayer: null,
      currentBid: 0,
      currentBidder: null,
      biddingTimerSeconds: 0,
      auctionPhase: AuctionPhase.PlayerSold,
    };
  }
}
