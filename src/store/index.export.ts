/**
 * Central export file for store components
 */

// Store configuration
export { store } from './index';
export type { RootState, AppDispatch } from './index';

// Hooks
export { useAppDispatch, useAppSelector } from './hooks';

// Auction slice
export {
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
  selectAuctionState,
  selectTeams,
  selectUserTeam,
  selectAITeams,
  selectCurrentPlayer,
  selectCurrentBid,
  selectCurrentBidder,
  selectBiddingTimer,
  selectAuctionPhase,
  selectSoldPlayers,
  selectPlayerPool,
  selectTeamById,
  selectNextBidAmount,
  selectCanUserBid,
} from './slices/auctionSlice';

// League slice
export {
  initializeLeague,
  simulateMatch,
  simulateAllMatches,
  updateStandings,
  resetLeague,
  selectLeagueState,
  selectLeagueTeams,
  selectFixtures,
  selectStandings,
  selectUserTeamMatches,
  selectCompletedMatches,
  selectIncompleteMatches,
  selectChampion,
  selectUserTeamStanding,
} from './slices/leagueSlice';

// Thunks
export {
  processUserBid,
  processUserRTM,
  startAuctionTimer,
  completePlayerAuction,
} from './thunks/auctionThunks';

export {
  triggerAIBidding,
  processAIRTMDecisions,
  startAIBiddingLoop,
} from './thunks/aiThunks';
