/**
 * Redux store configuration for IPL Auction Manager
 */

import { configureStore } from '@reduxjs/toolkit';
import auctionReducer from './slices/auctionSlice';
import leagueReducer from './slices/leagueSlice';
import { persistenceMiddleware } from './middleware/persistenceMiddleware';

export const store = configureStore({
  reducer: {
    auction: auctionReducer,
    league: leagueReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serialization checks
        ignoredActions: ['auction/placeBid', 'auction/processAIBids'],
      },
    }).concat(persistenceMiddleware),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
