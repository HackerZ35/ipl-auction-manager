/**
 * Type guards and validation utilities for IPL Auction Manager
 */

import {
  Player,
  Team,
  AuctionState,
  Match,
  TeamStanding,
  LeagueSeason,
  PlayerRole,
  AIStrategyProfile,
  AuctionPhase,
  SoldPlayer,
} from './types';

// ============================================================================
// Type Guards for Enums
// ============================================================================

export function isPlayerRole(value: unknown): value is PlayerRole {
  return (
    typeof value === 'string' &&
    Object.values(PlayerRole).includes(value as PlayerRole)
  );
}

export function isAIStrategyProfile(
  value: unknown,
): value is AIStrategyProfile {
  return (
    typeof value === 'string' &&
    Object.values(AIStrategyProfile).includes(value as AIStrategyProfile)
  );
}

export function isAuctionPhase(value: unknown): value is AuctionPhase {
  return (
    typeof value === 'string' &&
    Object.values(AuctionPhase).includes(value as AuctionPhase)
  );
}

// ============================================================================
// Type Guards for Interfaces
// ============================================================================

export function isPlayer(value: unknown): value is Player {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.rating === 'number' &&
    obj.rating >= 70 &&
    obj.rating <= 100 &&
    isPlayerRole(obj.role) &&
    typeof obj.nationality === 'string' &&
    typeof obj.basePrice === 'number' &&
    obj.basePrice > 0 &&
    typeof obj.isOverseas === 'boolean'
  );
}

export function isTeam(value: unknown): value is Team {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.purse === 'number' &&
    obj.purse >= 0 &&
    Array.isArray(obj.squad) &&
    obj.squad.every(isPlayer) &&
    typeof obj.rtmCardsRemaining === 'number' &&
    obj.rtmCardsRemaining >= 0 &&
    typeof obj.isUserControlled === 'boolean' &&
    (obj.strategyProfile === undefined ||
      isAIStrategyProfile(obj.strategyProfile))
  );
}

export function isSoldPlayer(value: unknown): value is SoldPlayer {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    isPlayer(obj.player) &&
    typeof obj.team === 'string' &&
    typeof obj.finalPrice === 'number' &&
    obj.finalPrice > 0 &&
    typeof obj.wasRTM === 'boolean'
  );
}

export function isAuctionState(value: unknown): value is AuctionState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    Array.isArray(obj.teams) &&
    obj.teams.every(isTeam) &&
    (obj.currentPlayer === null || isPlayer(obj.currentPlayer)) &&
    typeof obj.currentBid === 'number' &&
    obj.currentBid >= 0 &&
    (obj.currentBidder === null || typeof obj.currentBidder === 'string') &&
    typeof obj.biddingTimerSeconds === 'number' &&
    obj.biddingTimerSeconds >= 0 &&
    Array.isArray(obj.playerPool) &&
    obj.playerPool.every(isPlayer) &&
    Array.isArray(obj.soldPlayers) &&
    obj.soldPlayers.every(isSoldPlayer) &&
    isAuctionPhase(obj.auctionPhase)
  );
}

export function isMatch(value: unknown): value is Match {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    typeof obj.id === 'string' &&
    typeof obj.homeTeam === 'string' &&
    typeof obj.awayTeam === 'string' &&
    (obj.winner === null || typeof obj.winner === 'string') &&
    typeof obj.completed === 'boolean'
  );
}

export function isTeamStanding(value: unknown): value is TeamStanding {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    typeof obj.teamId === 'string' &&
    typeof obj.wins === 'number' &&
    obj.wins >= 0 &&
    typeof obj.losses === 'number' &&
    obj.losses >= 0 &&
    typeof obj.points === 'number' &&
    obj.points >= 0
  );
}

export function isLeagueSeason(value: unknown): value is LeagueSeason {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    Array.isArray(obj.teams) &&
    obj.teams.every(isTeam) &&
    Array.isArray(obj.fixtures) &&
    obj.fixtures.every(isMatch) &&
    Array.isArray(obj.standings) &&
    obj.standings.every(isTeamStanding)
  );
}

// ============================================================================
// Validation Utilities
// ============================================================================

/**
 * Validates that a player rating is within the valid range (70-100)
 */
export function isValidPlayerRating(rating: number): boolean {
  return rating >= 70 && rating <= 100;
}

/**
 * Validates that a purse amount is non-negative
 */
export function isValidPurse(purse: number): boolean {
  return purse >= 0;
}

/**
 * Validates that RTM cards count is non-negative
 */
export function isValidRTMCount(count: number): boolean {
  return count >= 0 && Number.isInteger(count);
}

/**
 * Validates that a bid amount is positive
 */
export function isValidBidAmount(amount: number): boolean {
  return amount > 0;
}
