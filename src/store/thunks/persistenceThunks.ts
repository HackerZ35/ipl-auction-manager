/**
 * Persistence thunks - handle saving and loading game state
 * Requirements: 12.1, 12.2
 */

import { createAsyncThunk } from '@reduxjs/toolkit';
import { PersistenceService } from '../../services/PersistenceService';
import { AuctionState, LeagueSeason } from '../../models/types';

const persistenceService = new PersistenceService();

/**
 * Save auction state to AsyncStorage
 */
export const saveAuctionState = createAsyncThunk(
  'persistence/saveAuctionState',
  async (state: AuctionState, { rejectWithValue }) => {
    try {
      await persistenceService.saveAuctionState(state);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save auction state';
      console.error('Save auction state error:', errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

/**
 * Load auction state from AsyncStorage
 */
export const loadAuctionState = createAsyncThunk(
  'persistence/loadAuctionState',
  async (_, { rejectWithValue }) => {
    try {
      const state = await persistenceService.loadAuctionState();
      return state;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load auction state';
      console.error('Load auction state error:', errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

/**
 * Save league state to AsyncStorage
 */
export const saveLeagueState = createAsyncThunk(
  'persistence/saveLeagueState',
  async (state: LeagueSeason, { rejectWithValue }) => {
    try {
      await persistenceService.saveLeagueState(state);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save league state';
      console.error('Save league state error:', errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

/**
 * Load league state from AsyncStorage
 */
export const loadLeagueState = createAsyncThunk(
  'persistence/loadLeagueState',
  async (_, { rejectWithValue }) => {
    try {
      const state = await persistenceService.loadLeagueState();
      return state;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load league state';
      console.error('Load league state error:', errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

/**
 * Clear all saved state
 */
export const clearAllState = createAsyncThunk(
  'persistence/clearAllState',
  async (_, { rejectWithValue }) => {
    try {
      await persistenceService.clearAllState();
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to clear state';
      console.error('Clear state error:', errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

