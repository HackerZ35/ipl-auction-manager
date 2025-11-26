/**
 * Core domain models and types for IPL Auction Manager
 */

// ============================================================================
// Enums
// ============================================================================

export enum PlayerRole {
  Batsman = 'BATSMAN',
  Bowler = 'BOWLER',
  AllRounder = 'ALL_ROUNDER',
  WicketKeeper = 'WICKET_KEEPER',
}

export enum AIStrategyProfile {
  Aggressive = 'AGGRESSIVE',
  Conservative = 'CONSERVATIVE',
  Balanced = 'BALANCED',
  YouthFocused = 'YOUTH_FOCUSED',
  StarHunter = 'STAR_HUNTER',
  ValueSeeker = 'VALUE_SEEKER',
  AllRounderFocus = 'ALL_ROUNDER_FOCUS',
  BowlingStrength = 'BOWLING_STRENGTH',
}

export enum AuctionPhase {
  NotStarted = 'NOT_STARTED',
  InProgress = 'IN_PROGRESS',
  PlayerBidding = 'PLAYER_BIDDING',
  PlayerSold = 'PLAYER_SOLD',
  PlayerUnsold = 'PLAYER_UNSOLD',
  Completed = 'COMPLETED',
}

// ============================================================================
// Interfaces
// ============================================================================

export interface Player {
  id: string;
  name: string;
  rating: number; // 70-100 (overall skill rating)
  role: PlayerRole;
  nationality: string;
  basePrice: number; // in Lakhs
  isOverseas: boolean;
  age: number;
  
  // Batting stats (optional - only for batsmen/all-rounders)
  battingStats?: {
    matches: number;
    runs: number;
    average: number;
    strikeRate: number;
    fifties: number;
    hundreds: number;
    highestScore: number;
  };
  
  // Bowling stats (optional - only for bowlers/all-rounders)
  bowlingStats?: {
    matches: number;
    wickets: number;
    average: number;
    economy: number;
    strikeRate: number;
    bestFigures: string; // e.g., "4/15"
    bowlingType?: 'Fast' | 'Medium' | 'Spin' | 'Off-Spin' | 'Leg-Spin';
  };
  
  // Additional info
  previousIPLTeam?: string; // For RTM card logic
  imageUrl?: string; // For UI
}

export interface Team {
  id: string;
  name: string;
  purse: number; // in Lakhs (10000 = ₹100 Crore)
  squad: Player[];
  rtmCardsRemaining: number;
  isUserControlled: boolean;
  strategyProfile?: AIStrategyProfile;
}

export interface SoldPlayer {
  player: Player;
  team: string; // team id
  finalPrice: number;
  wasRTM: boolean;
}

export interface AuctionState {
  teams: Team[];
  currentPlayer: Player | null;
  currentBid: number;
  currentBidder: string | null; // team id
  biddingTimerSeconds: number;
  playerPool: Player[];
  soldPlayers: SoldPlayer[];
  auctionPhase: AuctionPhase;
}

export interface Match {
  id: string;
  homeTeam: string; // team id
  awayTeam: string; // team id
  winner: string | null; // team id or null for tie
  completed: boolean;
}

export interface TeamStanding {
  teamId: string;
  wins: number;
  losses: number;
  points: number;
}

export interface LeagueSeason {
  teams: Team[];
  fixtures: Match[];
  standings: TeamStanding[];
}

// ============================================================================
// Validation Interfaces
// ============================================================================

export interface BidValidation {
  isValid: boolean;
  reason?: string;
  requiredIncrement?: number;
}

export interface SquadValidation {
  canAdd: boolean;
  reason?: string;
  violatedRule?: 'MAX_SQUAD_SIZE' | 'MAX_OVERSEAS' | 'INSUFFICIENT_PURSE';
}
