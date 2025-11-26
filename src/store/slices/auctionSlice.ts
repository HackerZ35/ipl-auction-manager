/**
 * Auction state slice - manages auction state with Redux Toolkit
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuctionState, Player, Team, AuctionPhase } from '../../models/types';
import { SQUAD_RULES, TIMER_CONFIG } from '../../models/constants';
import { BiddingEngine } from '../../services/BiddingEngine';
import { AuctionController } from '../../services/AuctionController';
import { AIDecisionEngine } from '../../services/AIDecisionEngine';
import type { RootState } from '../index';
import { loadAuctionState } from '../thunks/persistenceThunks';

// Initial state
const initialState: AuctionState = {
  teams: [],
  currentPlayer: null,
  currentBid: 0,
  currentBidder: null,
  biddingTimerSeconds: 0,
  playerPool: [],
  soldPlayers: [],
  auctionPhase: AuctionPhase.NotStarted,
};

// Create service instances (these are stateless, so safe to use here)
const biddingEngine = new BiddingEngine();
const auctionController = new AuctionController();
const aiEngine = new AIDecisionEngine();

const auctionSlice = createSlice({
  name: 'auction',
  initialState,
  reducers: {
    // Initialize auction with teams and player pool
    initializeAuction: (
      state,
      action: PayloadAction<{
        playerPool: Player[];
        userTeamName?: string;
        aiTeamNames?: string[];
      }>
    ) => {
      const { playerPool, userTeamName, aiTeamNames } = action.payload;
      const newState = auctionController.initializeAuction(
        playerPool,
        userTeamName,
        aiTeamNames
      );
      return newState;
    },

    // Present next player for auction
    presentNextPlayer: (state) => {
      const newState = auctionController.presentNextPlayer(state);
      return newState;
    },

    // Place a bid
    placeBid: (
      state,
      action: PayloadAction<{ teamId: string; amount: number }>
    ) => {
      const { teamId, amount } = action.payload;
      try {
        const newState = biddingEngine.placeBid(state, teamId, amount);
        return newState;
      } catch (error) {
        // If bid fails, return current state unchanged
        console.error('Bid placement failed:', error);
        return state;
      }
    },

    // Use RTM card
    useRTMCard: (state, action: PayloadAction<{ teamId: string }>) => {
      const { teamId } = action.payload;
      try {
        const newState = biddingEngine.useRTMCard(state, teamId);
        return newState;
      } catch (error) {
        console.error('RTM card usage failed:', error);
        return state;
      }
    },

    // Finalize player sale
    finalizePlayerSale: (state) => {
      try {
        const newState = biddingEngine.finalizePlayerSale(state);
        return newState;
      } catch (error) {
        console.error('Player sale finalization failed:', error);
        return state;
      }
    },

    // Update timer (decrement by 1 second)
    decrementTimer: (state) => {
      if (state.biddingTimerSeconds > 0) {
        state.biddingTimerSeconds = Math.max(0, state.biddingTimerSeconds - 1);
      }
    },

    // Handle timer expiration
    handleTimerExpiration: (state) => {
      if (state.biddingTimerSeconds === 0 && state.currentPlayer) {
        try {
          const newState = biddingEngine.finalizePlayerSale(state);
          return newState;
        } catch (error) {
          console.error('Timer expiration handling failed:', error);
          return state;
        }
      }
    },

    // Complete auction
    completeAuction: (state) => {
      try {
        const newState = auctionController.completeAuction(state);
        return newState;
      } catch (error) {
        console.error('Auction completion failed:', error);
        return state;
      }
    },

    // Process AI bids - triggered after user bid or timer tick
    processAIBids: (state) => {
      if (!state.currentPlayer) {
        return;
      }

      // Get all AI teams
      const aiTeams = state.teams.filter((t) => !t.isUserControlled);

      // Shuffle AI teams to randomize bidding order
      const shuffledAITeams = [...aiTeams].sort(() => Math.random() - 0.5);

      // Try each AI team in random order
      for (const aiTeam of shuffledAITeams) {
        // Check if AI should bid
        if (
          aiEngine.shouldBid(aiTeam, state.currentPlayer, state.currentBid)
        ) {
          // Get next bid amount
          const nextBid = aiEngine.getNextBid(aiTeam, state.currentBid);

          try {
            // Place the bid
            const newState = biddingEngine.placeBid(state, aiTeam.id, nextBid);
            return newState;
          } catch (error) {
            // If bid fails, continue to next AI team
            continue;
          }
        }
      }

      // No AI bid placed, return unchanged state
      return state;
    },

    // Clear AI valuation cache (should be called when new player is presented)
    clearAICache: (state) => {
      aiEngine.clearValuationCache();
    },

    // Reset auction to initial state
    resetAuction: () => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    // Handle loading auction state from persistence
    builder.addCase(loadAuctionState.fulfilled, (state, action) => {
      if (action.payload) {
        return action.payload;
      }
    });
  },
});

// Export actions
export const {
  initializeAuction,
  presentNextPlayer,
  placeBid,
  useRTMCard,
  finalizePlayerSale,
  decrementTimer,
  handleTimerExpiration,
  completeAuction,
  processAIBids,
  clearAICache,
  resetAuction,
} = auctionSlice.actions;

// Selectors
export const selectAuctionState = (state: RootState) => state.auction;
export const selectTeams = (state: RootState) => state.auction.teams;
export const selectUserTeam = (state: RootState) =>
  state.auction.teams.find((team) => team.isUserControlled);
export const selectAITeams = (state: RootState) =>
  state.auction.teams.filter((team) => !team.isUserControlled);
export const selectCurrentPlayer = (state: RootState) =>
  state.auction.currentPlayer;
export const selectCurrentBid = (state: RootState) => state.auction.currentBid;
export const selectCurrentBidder = (state: RootState) =>
  state.auction.currentBidder;
export const selectBiddingTimer = (state: RootState) =>
  state.auction.biddingTimerSeconds;
export const selectAuctionPhase = (state: RootState) =>
  state.auction.auctionPhase;
export const selectSoldPlayers = (state: RootState) =>
  state.auction.soldPlayers;
export const selectPlayerPool = (state: RootState) => state.auction.playerPool;

// Derived selectors
export const selectTeamById = (state: RootState, teamId: string) =>
  state.auction.teams.find((team) => team.id === teamId);

export const selectNextBidAmount = (state: RootState) => {
  const currentBid = state.auction.currentBid;
  const increment = biddingEngine.calculateBidIncrement(currentBid);
  return currentBid + increment;
};

export const selectCanUserBid = (state: RootState) => {
  const userTeam = selectUserTeam(state);
  if (!userTeam) return false;

  const nextBid = selectNextBidAmount(state);
  const currentPlayer = state.auction.currentPlayer;
  const validation = biddingEngine.validateBid(
    userTeam,
    nextBid,
    state.auction.currentBid,
    currentPlayer || undefined
  );

  return validation.isValid;
};

// Export reducer
export default auctionSlice.reducer;
