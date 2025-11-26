/**
 * Constants for IPL Auction Manager
 */

// ============================================================================
// Squad Rules
// ============================================================================

export const SQUAD_RULES = {
  MIN_PLAYERS: 18,
  MAX_PLAYERS: 25,
  MAX_OVERSEAS: 8,
  INITIAL_PURSE: 10000, // ₹100 Crore in Lakhs
  INITIAL_RTM_CARDS: 3,
} as const;

// ============================================================================
// Bid Slabs Configuration
// ============================================================================

export interface BidSlab {
  minBid: number;
  maxBid: number;
  increment: number;
}

export const BID_SLABS: readonly BidSlab[] = [
  { minBid: 0, maxBid: 100, increment: 5 }, // ₹0 - ₹1 Cr: ₹5L increments
  { minBid: 100, maxBid: 200, increment: 10 }, // ₹1 - ₹2 Cr: ₹10L increments
  { minBid: 200, maxBid: 500, increment: 20 }, // ₹2 - ₹5 Cr: ₹20L increments
  { minBid: 500, maxBid: Infinity, increment: 25 }, // ₹5 Cr+: ₹25L increments
] as const;

// ============================================================================
// Timer Configuration
// ============================================================================

export const TIMER_CONFIG = {
  BIDDING_DURATION_SECONDS: 10,
  TICK_INTERVAL_MS: 100, // Update UI every 100ms for smooth countdown
} as const;
