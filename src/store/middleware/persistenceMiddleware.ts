/**
 * Persistence middleware - auto-saves state on critical changes
 * Requirements: 12.1, 12.2
 */

import { Middleware } from '@reduxjs/toolkit';
import { PersistenceService } from '../../services/PersistenceService';
import type { RootState } from '../index';

const persistenceService = new PersistenceService();

// Actions that trigger auto-save for auction state
const AUCTION_SAVE_TRIGGERS = [
  'auction/placeBid',
  'auction/useRTMCard',
  'auction/finalizePlayerSale',
  'auction/presentNextPlayer',
  'auction/completeAuction',
  'auction/initializeAuction',
];

// Actions that trigger auto-save for league state
const LEAGUE_SAVE_TRIGGERS = [
  'league/simulateMatch',
  'league/simulateAllMatches',
  'league/initializeLeague',
];

/**
 * Middleware that automatically saves state after critical actions
 */
export const persistenceMiddleware: Middleware =
  (store) => (next) => async (action: any) => {
    // Let the action pass through first
    const result = next(action);

    // Check if this action should trigger a save
    const actionType = action.type as string;

    try {
      if (AUCTION_SAVE_TRIGGERS.includes(actionType)) {
        // Save auction state
        const state = store.getState();
        await persistenceService.saveAuctionState(state.auction);
      }

      if (LEAGUE_SAVE_TRIGGERS.includes(actionType)) {
        // Save league state
        const state = store.getState();
        await persistenceService.saveLeagueState(state.league);
      }
    } catch (error) {
      // Log error but don't block the action
      console.error('Failed to auto-save state:', error);
    }

    return result;
  };

