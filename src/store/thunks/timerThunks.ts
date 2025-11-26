/**
 * Timer thunks - Manages timer integration with Redux state
 */

import { createAsyncThunk } from '@reduxjs/toolkit';
import { TimerService } from '../../services/TimerService';
import { TIMER_CONFIG } from '../../models/constants';
import {
  decrementTimer,
  handleTimerExpiration,
  processAIBids,
} from '../slices/auctionSlice';
import type { RootState } from '../index';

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
 * Start the bidding timer
 * Called when a new player is presented for auction
 */
export const startBiddingTimer = createAsyncThunk<
  void,
  void,
  { state: RootState }
>('timer/startBiddingTimer', async (_, { dispatch, getState }) => {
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
>('timer/resetBiddingTimer', async (_, { dispatch }) => {
  const timer = getTimerService();
  
  // Reset timer to full duration
  timer.reset(TIMER_CONFIG.BIDDING_DURATION_SECONDS);
});

/**
 * Stop the bidding timer
 * Called when player is sold or auction is paused
 */
export const stopBiddingTimer = createAsyncThunk<void, void>(
  'timer/stopBiddingTimer',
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
  'timer/pauseBiddingTimer',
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
  'timer/resumeBiddingTimer',
  async () => {
    const timer = getTimerService();
    timer.resume();
  }
);
