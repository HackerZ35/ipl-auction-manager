/**
 * Unit tests for type guards and validation utilities
 * Requirements: 1.1, 2.1, 4.1-4.4
 */

import {
  isPlayerRole,
  isAIStrategyProfile,
  isAuctionPhase,
  isPlayer,
  isTeam,
  isSoldPlayer,
  isAuctionState,
  isMatch,
  isTeamStanding,
  isLeagueSeason,
  isValidPlayerRating,
  isValidPurse,
  isValidRTMCount,
  isValidBidAmount,
} from './guards';
import {
  PlayerRole,
  AIStrategyProfile,
  AuctionPhase,
  Player,
  Team,
  SoldPlayer,
  AuctionState,
  Match,
  TeamStanding,
  LeagueSeason,
} from './types';

describe('Type Guards - Enums', () => {
  describe('isPlayerRole', () => {
    it('should validate correct PlayerRole values', () => {
      expect(isPlayerRole(PlayerRole.Batsman)).toBe(true);
      expect(isPlayerRole(PlayerRole.Bowler)).toBe(true);
      expect(isPlayerRole(PlayerRole.AllRounder)).toBe(true);
      expect(isPlayerRole(PlayerRole.WicketKeeper)).toBe(true);
    });

    it('should reject incorrect values', () => {
      expect(isPlayerRole('INVALID')).toBe(false);
      expect(isPlayerRole(123)).toBe(false);
      expect(isPlayerRole(null)).toBe(false);
      expect(isPlayerRole(undefined)).toBe(false);
      expect(isPlayerRole({})).toBe(false);
    });
  });

  describe('isAIStrategyProfile', () => {
    it('should validate correct AIStrategyProfile values', () => {
      expect(isAIStrategyProfile(AIStrategyProfile.Aggressive)).toBe(true);
      expect(isAIStrategyProfile(AIStrategyProfile.Conservative)).toBe(true);
      expect(isAIStrategyProfile(AIStrategyProfile.Balanced)).toBe(true);
      expect(isAIStrategyProfile(AIStrategyProfile.YouthFocused)).toBe(true);
      expect(isAIStrategyProfile(AIStrategyProfile.StarHunter)).toBe(true);
      expect(isAIStrategyProfile(AIStrategyProfile.ValueSeeker)).toBe(true);
      expect(isAIStrategyProfile(AIStrategyProfile.AllRounderFocus)).toBe(true);
      expect(isAIStrategyProfile(AIStrategyProfile.BowlingStrength)).toBe(true);
    });

    it('should reject incorrect values', () => {
      expect(isAIStrategyProfile('INVALID')).toBe(false);
      expect(isAIStrategyProfile(123)).toBe(false);
      expect(isAIStrategyProfile(null)).toBe(false);
    });
  });

  describe('isAuctionPhase', () => {
    it('should validate correct AuctionPhase values', () => {
      expect(isAuctionPhase(AuctionPhase.NotStarted)).toBe(true);
      expect(isAuctionPhase(AuctionPhase.InProgress)).toBe(true);
      expect(isAuctionPhase(AuctionPhase.PlayerBidding)).toBe(true);
      expect(isAuctionPhase(AuctionPhase.PlayerSold)).toBe(true);
      expect(isAuctionPhase(AuctionPhase.PlayerUnsold)).toBe(true);
      expect(isAuctionPhase(AuctionPhase.Completed)).toBe(true);
    });

    it('should reject incorrect values', () => {
      expect(isAuctionPhase('INVALID')).toBe(false);
      expect(isAuctionPhase(123)).toBe(false);
    });
  });
});

describe('Type Guards - Interfaces', () => {
  describe('isPlayer', () => {
    const validPlayer: Player = {
      id: 'player-1',
      name: 'Test Player',
      rating: 85,
      role: PlayerRole.Batsman,
      nationality: 'India',
      basePrice: 50,
      isOverseas: false,
    };

    it('should validate correct Player objects', () => {
      expect(isPlayer(validPlayer)).toBe(true);
    });

    it('should reject players with invalid rating (below 70)', () => {
      expect(isPlayer({ ...validPlayer, rating: 69 })).toBe(false);
    });

    it('should reject players with invalid rating (above 100)', () => {
      expect(isPlayer({ ...validPlayer, rating: 101 })).toBe(false);
    });

    it('should reject players with invalid role', () => {
      expect(isPlayer({ ...validPlayer, role: 'INVALID' })).toBe(false);
    });

    it('should reject players with negative basePrice', () => {
      expect(isPlayer({ ...validPlayer, basePrice: -10 })).toBe(false);
    });

    it('should reject non-object values', () => {
      expect(isPlayer(null)).toBe(false);
      expect(isPlayer(undefined)).toBe(false);
      expect(isPlayer('string')).toBe(false);
      expect(isPlayer(123)).toBe(false);
    });
  });

  describe('isTeam', () => {
    const validTeam: Team = {
      id: 'team-1',
      name: 'Test Team',
      purse: 10000,
      squad: [],
      rtmCardsRemaining: 3,
      isUserControlled: true,
      strategyProfile: undefined,
    };

    it('should validate correct Team objects', () => {
      expect(isTeam(validTeam)).toBe(true);
    });

    it('should validate Team with AI strategy profile', () => {
      expect(
        isTeam({
          ...validTeam,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Aggressive,
        }),
      ).toBe(true);
    });

    it('should reject teams with negative purse', () => {
      expect(isTeam({ ...validTeam, purse: -100 })).toBe(false);
    });

    it('should reject teams with negative RTM cards', () => {
      expect(isTeam({ ...validTeam, rtmCardsRemaining: -1 })).toBe(false);
    });

    it('should reject teams with invalid squad', () => {
      expect(isTeam({ ...validTeam, squad: [{ invalid: 'player' }] })).toBe(
        false,
      );
    });
  });

  describe('isSoldPlayer', () => {
    const validPlayer: Player = {
      id: 'player-1',
      name: 'Test Player',
      rating: 85,
      role: PlayerRole.Batsman,
      nationality: 'India',
      basePrice: 50,
      isOverseas: false,
    };

    const validSoldPlayer: SoldPlayer = {
      player: validPlayer,
      team: 'team-1',
      finalPrice: 100,
      wasRTM: false,
    };

    it('should validate correct SoldPlayer objects', () => {
      expect(isSoldPlayer(validSoldPlayer)).toBe(true);
    });

    it('should reject SoldPlayer with invalid player', () => {
      expect(
        isSoldPlayer({ ...validSoldPlayer, player: { invalid: 'data' } }),
      ).toBe(false);
    });

    it('should reject SoldPlayer with negative finalPrice', () => {
      expect(isSoldPlayer({ ...validSoldPlayer, finalPrice: -50 })).toBe(
        false,
      );
    });
  });

  describe('isMatch', () => {
    const validMatch: Match = {
      id: 'match-1',
      homeTeam: 'team-1',
      awayTeam: 'team-2',
      winner: 'team-1',
      completed: true,
    };

    it('should validate correct Match objects', () => {
      expect(isMatch(validMatch)).toBe(true);
    });

    it('should validate Match with null winner', () => {
      expect(isMatch({ ...validMatch, winner: null })).toBe(true);
    });

    it('should reject Match with invalid completed field', () => {
      expect(isMatch({ ...validMatch, completed: 'yes' })).toBe(false);
    });
  });

  describe('isTeamStanding', () => {
    const validStanding: TeamStanding = {
      teamId: 'team-1',
      wins: 10,
      losses: 4,
      points: 20,
    };

    it('should validate correct TeamStanding objects', () => {
      expect(isTeamStanding(validStanding)).toBe(true);
    });

    it('should reject TeamStanding with negative wins', () => {
      expect(isTeamStanding({ ...validStanding, wins: -1 })).toBe(false);
    });

    it('should reject TeamStanding with negative losses', () => {
      expect(isTeamStanding({ ...validStanding, losses: -1 })).toBe(false);
    });

    it('should reject TeamStanding with negative points', () => {
      expect(isTeamStanding({ ...validStanding, points: -1 })).toBe(false);
    });
  });
});

describe('Validation Utilities', () => {
  describe('isValidPlayerRating', () => {
    it('should accept ratings within valid range (70-100)', () => {
      expect(isValidPlayerRating(70)).toBe(true);
      expect(isValidPlayerRating(85)).toBe(true);
      expect(isValidPlayerRating(100)).toBe(true);
    });

    it('should reject ratings below 70', () => {
      expect(isValidPlayerRating(69)).toBe(false);
      expect(isValidPlayerRating(0)).toBe(false);
    });

    it('should reject ratings above 100', () => {
      expect(isValidPlayerRating(101)).toBe(false);
      expect(isValidPlayerRating(150)).toBe(false);
    });
  });

  describe('isValidPurse', () => {
    it('should accept non-negative purse values', () => {
      expect(isValidPurse(0)).toBe(true);
      expect(isValidPurse(10000)).toBe(true);
      expect(isValidPurse(5000)).toBe(true);
    });

    it('should reject negative purse values', () => {
      expect(isValidPurse(-1)).toBe(false);
      expect(isValidPurse(-1000)).toBe(false);
    });
  });

  describe('isValidRTMCount', () => {
    it('should accept non-negative integer RTM counts', () => {
      expect(isValidRTMCount(0)).toBe(true);
      expect(isValidRTMCount(3)).toBe(true);
      expect(isValidRTMCount(5)).toBe(true);
    });

    it('should reject negative RTM counts', () => {
      expect(isValidRTMCount(-1)).toBe(false);
    });

    it('should reject non-integer RTM counts', () => {
      expect(isValidRTMCount(2.5)).toBe(false);
    });
  });

  describe('isValidBidAmount', () => {
    it('should accept positive bid amounts', () => {
      expect(isValidBidAmount(1)).toBe(true);
      expect(isValidBidAmount(100)).toBe(true);
      expect(isValidBidAmount(500)).toBe(true);
    });

    it('should reject zero and negative bid amounts', () => {
      expect(isValidBidAmount(0)).toBe(false);
      expect(isValidBidAmount(-50)).toBe(false);
    });
  });
});
