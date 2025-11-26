/**
 * Auction thunks - async actions and complex logic for auction state
 */

import { createAsyncThunk } from '@reduxjs/toolkit';
import { RootState } from '../index';
import { BiddingEngine } from '../../services/BiddingEngine';
import { AuctionController } from '../../services/AuctionController';
import { TimerService } from '../../services/TimerService';
import { TIMER_CONFIG } from '../../models/constants';
import {
  placeBid,
  useRTMCard,
  finalizePlayerSale,
  presentNextPlayer,
  decrementTimer,
  handleTimerExpiration,
  processAIBids,
} from '../slices/auctionSlice';

const biddingEngine = new BiddingEngine();
const auctionController = new AuctionController();

// Singleton timer service instance
let timerService: TimerService | null = null;

/**
 * Get or create timer service instance
 */
function getTimerService(): TimerService {
  if (!timerService) {
    timerService = new TimerService();
  }
  return timerService;
}

/**
 * Process user bid - validates and places bid for user team
 */
export const processUserBid = createAsyncThunk<
  void,
  { teamId: string },
  { state: RootState }
>('auction/processUserBid', async ({ teamId }, { getState, dispatch }) => {
  const state = getState().auction;
  
  if (!state.currentPlayer) {
    throw new Error('No player currently being auctioned');
  }

  const team = state.teams.find((t) => t.id === teamId);
  if (!team) {
    throw new Error(`Team with id ${teamId} not found`);
  }

  // Calculate next bid amount
  const increment = biddingEngine.calculateBidIncrement(state.currentBid);
  const nextBid = state.currentBid + increment;

  // Validate the bid
  const validation = biddingEngine.validateBid(team, nextBid, state.currentBid);
  if (!validation.isValid) {
    throw new Error(validation.reason);
  }

  // Place the bid
  dispatch(placeBid({ teamId, amount: nextBid }));
});

/**
 * Process user RTM card usage
 */
export const processUserRTM = createAsyncThunk<
  void,
  { teamId: string },
  { state: RootState }
>('auction/processUserRTM', async ({ teamId }, { getState, dispatch }) => {
  const state = getState().auction;

  if (!state.currentPlayer) {
    throw new Error('No player currently being auctioned');
  }

  const team = state.teams.find((t) => t.id === teamId);
  if (!team) {
    throw new Error(`Team with id ${teamId} not found`);
  }

  // Validate RTM usage
  if (team.rtmCardsRemaining <= 0) {
    throw new Error('No RTM cards remaining');
  }

  if (team.purse < state.currentBid) {
    throw new Error('Insufficient purse for RTM');
  }

  // Use RTM card
  dispatch(useRTMCard({ teamId }));
});

/**
 * Start auction timer - handles countdown and expiration
 * Uses TimerService for precise timing with 100ms intervals
 */
export const startAuctionTimer = createAsyncThunk<
  void,
  void,
  { state: RootState }
>('auction/startAuctionTimer', async (_, { getState, dispatch }) => {
  const timer = getTimerService();

  // Start timer with configured duration
  timer.start(
    TIMER_CONFIG.BIDDING_DURATION_SECONDS,
    // On tick callback - update state
    (remainingSeconds) => {
      dispatch(decrementTimer());
      
      // Process AI bids periodically (every 2 seconds)
      const state = getState();
      if (remainingSeconds % 2 === 0 && state.auction.currentPlayer) {
        dispatch(processAIBids());
      }
    },
    // On expiration callback - finalize sale
    () => {
      dispatch(handleTimerExpiration());
    }
  );
});

/**
 * Reset the bidding timer
 * Called when a valid bid is placed
 */
export const resetBiddingTimer = createAsyncThunk<
  void,
  void,
  { state: RootState }
>('auction/resetBiddingTimer', async (_, { dispatch }) => {
  const timer = getTimerService();
  
  // Reset timer to full duration
  timer.reset(TIMER_CONFIG.BIDDING_DURATION_SECONDS);
});

/**
 * Stop the bidding timer
 * Called when player is sold or auction is paused
 */
export const stopBiddingTimer = createAsyncThunk<void, void>(
  'auction/stopBiddingTimer',
  async () => {
    const timer = getTimerService();
    timer.stop();
  }
);

/**
 * Pause the bidding timer
 * Called when auction needs to be paused
 */
export const pauseBiddingTimer = createAsyncThunk<void, void>(
  'auction/pauseBiddingTimer',
  async () => {
    const timer = getTimerService();
    timer.pause();
  }
);

/**
 * Resume the bidding timer
 * Called when auction is resumed from pause
 */
export const resumeBiddingTimer = createAsyncThunk<void, void>(
  'auction/resumeBiddingTimer',
  async () => {
    const timer = getTimerService();
    timer.resume();
  }
);

/**
 * Complete player auction and move to next player
 */
export const completePlayerAuction = createAsyncThunk<
  void,
  void,
  { state: RootState }
>('auction/completePlayerAuction', async (_, { getState, dispatch }) => {
  const state = getState().auction;

  // Finalize current player if needed
  if (state.currentPlayer && state.biddingTimerSeconds === 0) {
    dispatch(finalizePlayerSale());
  }

  // Present next player
  dispatch(presentNextPlayer());
});

export default {
  processUserBid,
  processUserRTM,
  startAuctionTimer,
  resetBiddingTimer,
  stopBiddingTimer,
  pauseBiddingTimer,
  resumeBiddingTimer,
  completePlayerAuction,
};
