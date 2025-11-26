/**
 * AI thunks - async actions for AI decision making
 */

import { createAsyncThunk } from '@reduxjs/toolkit';
import { RootState } from '../index';
import { AIDecisionEngine } from '../../services/AIDecisionEngine';
import { processAIBids, useRTMCard } from '../slices/auctionSlice';

const aiEngine = new AIDecisionEngine();

/**
 * Trigger AI bidding cycle
 * This should be called after user bids or periodically during auction
 */
export const triggerAIBidding = createAsyncThunk<
  void,
  void,
  { state: RootState }
>('auction/triggerAIBidding', async (_, { getState, dispatch }) => {
  const state = getState().auction;

  if (!state.currentPlayer) {
    return;
  }

  // Process AI bids through the reducer
  dispatch(processAIBids());
});

/**
 * Process AI RTM decisions when player is about to be sold
 */
export const processAIRTMDecisions = createAsyncThunk<
  void,
  void,
  { state: RootState }
>('auction/processAIRTMDecisions', async (_, { getState, dispatch }) => {
  const state = getState().auction;

  if (!state.currentPlayer || !state.currentBidder) {
    return;
  }

  // Get all AI teams except the current bidder
  const aiTeams = state.teams.filter(
    (t) => !t.isUserControlled && t.id !== state.currentBidder
  );

  // Check each AI team for RTM usage
  for (const aiTeam of aiTeams) {
    const shouldUseRTM = aiEngine.shouldUseRTM(
      aiTeam,
      state.currentPlayer,
      state.currentBid
    );

    if (shouldUseRTM) {
      // Use RTM card
      dispatch(useRTMCard({ teamId: aiTeam.id }));
      // Only one team can use RTM
      break;
    }
  }
});

/**
 * Start AI bidding loop - continuously checks for AI bids during auction
 */
export const startAIBiddingLoop = createAsyncThunk<
  void,
  void,
  { state: RootState }
>('auction/startAIBiddingLoop', async (_, { getState, dispatch }) => {
  const checkInterval = setInterval(() => {
    const state = getState().auction;

    // Stop if no current player or auction not in bidding phase
    if (
      !state.currentPlayer ||
      state.auctionPhase !== 'PLAYER_BIDDING' ||
      state.biddingTimerSeconds <= 0
    ) {
      clearInterval(checkInterval);
      return;
    }

    // Trigger AI bidding with some randomness (30% chance per check)
    if (Math.random() < 0.3) {
      dispatch(triggerAIBidding());
    }
  }, 1000); // Check every second
});

export default {
  triggerAIBidding,
  processAIRTMDecisions,
  startAIBiddingLoop,
};
