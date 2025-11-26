/**
 * Unit tests for player data generation and utilities
 * Requirements: 1.4
 */

import {
  IPL_PLAYERS,
  IPL_TEAM_NAMES,
  getShuffledPlayers,
  getPlayersByRole,
  getTopPlayers,
} from './players';
import { PlayerRole } from '../models/types';

describe('Player Database', () => {
  describe('IPL_PLAYERS', () => {
    it('should have players with valid data', () => {
      expect(IPL_PLAYERS.length).toBeGreaterThan(0);

      IPL_PLAYERS.forEach(player => {
        // Basic fields
        expect(player.id).toBeTruthy();
        expect(player.name).toBeTruthy();
        expect(player.nationality).toBeTruthy();
        expect(player.basePrice).toBeGreaterThan(0);
        expect(typeof player.isOverseas).toBe('boolean');
        expect(player.age).toBeGreaterThan(0);

        // Rating should be between 70-100
        expect(player.rating).toBeGreaterThanOrEqual(70);
        expect(player.rating).toBeLessThanOrEqual(100);

        // Role should be valid
        expect(Object.values(PlayerRole)).toContain(player.role);
      });
    });

    it('should have appropriate rating distribution', () => {
      const starPlayers = IPL_PLAYERS.filter(p => p.rating >= 90);
      const premiumPlayers = IPL_PLAYERS.filter(p => p.rating >= 85 && p.rating < 90);
      const goodPlayers = IPL_PLAYERS.filter(p => p.rating >= 80 && p.rating < 85);
      const solidPlayers = IPL_PLAYERS.filter(p => p.rating >= 75 && p.rating < 80);
      const emergingPlayers = IPL_PLAYERS.filter(p => p.rating >= 70 && p.rating < 75);

      // Should have players in each category
      expect(starPlayers.length).toBeGreaterThan(0);
      expect(premiumPlayers.length).toBeGreaterThan(0);
      expect(goodPlayers.length).toBeGreaterThan(0);
      expect(solidPlayers.length).toBeGreaterThan(0);
      expect(emergingPlayers.length).toBeGreaterThan(0);

      // Star players should be minority (realistic distribution - less than 40%)
      expect(starPlayers.length).toBeLessThan(IPL_PLAYERS.length * 0.4);
    });

    it('should have base prices correlated with ratings', () => {
      // Group players by rating tiers
      const starPlayers = IPL_PLAYERS.filter(p => p.rating >= 90);
      const emergingPlayers = IPL_PLAYERS.filter(p => p.rating >= 70 && p.rating < 75);

      // Calculate average base prices
      const avgStarPrice = starPlayers.reduce((sum, p) => sum + p.basePrice, 0) / starPlayers.length;
      const avgEmergingPrice = emergingPlayers.reduce((sum, p) => sum + p.basePrice, 0) / emergingPlayers.length;

      // Star players should have higher average base price
      expect(avgStarPrice).toBeGreaterThan(avgEmergingPrice);

      // Check individual correlation: higher rated players generally have higher base prices
      const sortedByRating = [...IPL_PLAYERS].sort((a, b) => b.rating - a.rating);
      const top10 = sortedByRating.slice(0, 10);
      const bottom10 = sortedByRating.slice(-10);

      const avgTop10Price = top10.reduce((sum, p) => sum + p.basePrice, 0) / 10;
      const avgBottom10Price = bottom10.reduce((sum, p) => sum + p.basePrice, 0) / 10;

      expect(avgTop10Price).toBeGreaterThan(avgBottom10Price);
    });

    it('should have all four player roles represented', () => {
      const roles = new Set(IPL_PLAYERS.map(p => p.role));

      expect(roles.has(PlayerRole.Batsman)).toBe(true);
      expect(roles.has(PlayerRole.Bowler)).toBe(true);
      expect(roles.has(PlayerRole.AllRounder)).toBe(true);
      expect(roles.has(PlayerRole.WicketKeeper)).toBe(true);
    });

    it('should have multiple nationalities', () => {
      const nationalities = new Set(IPL_PLAYERS.map(p => p.nationality));

      // Should have at least India and some overseas nations
      expect(nationalities.has('India')).toBe(true);
      expect(nationalities.size).toBeGreaterThan(1);
    });

    it('should correctly mark overseas players', () => {
      IPL_PLAYERS.forEach(player => {
        if (player.nationality === 'India') {
          expect(player.isOverseas).toBe(false);
        } else {
          expect(player.isOverseas).toBe(true);
        }
      });
    });

    it('should have unique player IDs', () => {
      const ids = IPL_PLAYERS.map(p => p.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have batting stats for batsmen and all-rounders', () => {
      const batsmen = IPL_PLAYERS.filter(
        p => p.role === PlayerRole.Batsman || p.role === PlayerRole.WicketKeeper || p.role === PlayerRole.AllRounder
      );

      batsmen.forEach(player => {
        if (player.battingStats) {
          expect(player.battingStats.matches).toBeGreaterThan(0);
          expect(player.battingStats.runs).toBeGreaterThanOrEqual(0);
          expect(player.battingStats.average).toBeGreaterThanOrEqual(0);
          expect(player.battingStats.strikeRate).toBeGreaterThan(0);
        }
      });
    });

    it('should have bowling stats for bowlers and all-rounders', () => {
      const bowlers = IPL_PLAYERS.filter(
        p => p.role === PlayerRole.Bowler || p.role === PlayerRole.AllRounder
      );

      bowlers.forEach(player => {
        if (player.bowlingStats) {
          expect(player.bowlingStats.matches).toBeGreaterThan(0);
          expect(player.bowlingStats.wickets).toBeGreaterThanOrEqual(0);
          expect(player.bowlingStats.economy).toBeGreaterThan(0);
        }
      });
    });
  });

  describe('IPL_TEAM_NAMES', () => {
    it('should have exactly 10 team names', () => {
      expect(IPL_TEAM_NAMES.length).toBe(10);
    });

    it('should have unique team names', () => {
      const uniqueNames = new Set(IPL_TEAM_NAMES);
      expect(uniqueNames.size).toBe(IPL_TEAM_NAMES.length);
    });

    it('should have non-empty team names', () => {
      IPL_TEAM_NAMES.forEach(name => {
        expect(name).toBeTruthy();
        expect(name.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getShuffledPlayers', () => {
    it('should return all players', () => {
      const shuffled = getShuffledPlayers();
      expect(shuffled.length).toBe(IPL_PLAYERS.length);
    });

    it('should return different order on multiple calls', () => {
      const shuffle1 = getShuffledPlayers();
      const shuffle2 = getShuffledPlayers();

      // Check that at least some players are in different positions
      let differentPositions = 0;
      for (let i = 0; i < shuffle1.length; i++) {
        if (shuffle1[i].id !== shuffle2[i].id) {
          differentPositions++;
        }
      }

      // With high probability, at least 30% of positions should differ
      expect(differentPositions).toBeGreaterThan(shuffle1.length * 0.3);
    });

    it('should not modify original array', () => {
      const originalFirst = IPL_PLAYERS[0];
      getShuffledPlayers();
      expect(IPL_PLAYERS[0]).toBe(originalFirst);
    });

    it('should contain all original players', () => {
      const shuffled = getShuffledPlayers();
      const originalIds = new Set(IPL_PLAYERS.map(p => p.id));
      const shuffledIds = new Set(shuffled.map(p => p.id));

      expect(shuffledIds.size).toBe(originalIds.size);
      originalIds.forEach(id => {
        expect(shuffledIds.has(id)).toBe(true);
      });
    });
  });

  describe('getPlayersByRole', () => {
    it('should return only batsmen when filtering for batsmen', () => {
      const batsmen = getPlayersByRole(PlayerRole.Batsman);
      batsmen.forEach(player => {
        expect(player.role).toBe(PlayerRole.Batsman);
      });
    });

    it('should return only bowlers when filtering for bowlers', () => {
      const bowlers = getPlayersByRole(PlayerRole.Bowler);
      bowlers.forEach(player => {
        expect(player.role).toBe(PlayerRole.Bowler);
      });
    });

    it('should return only all-rounders when filtering for all-rounders', () => {
      const allRounders = getPlayersByRole(PlayerRole.AllRounder);
      allRounders.forEach(player => {
        expect(player.role).toBe(PlayerRole.AllRounder);
      });
    });

    it('should return only wicket-keepers when filtering for wicket-keepers', () => {
      const wicketKeepers = getPlayersByRole(PlayerRole.WicketKeeper);
      wicketKeepers.forEach(player => {
        expect(player.role).toBe(PlayerRole.WicketKeeper);
      });
    });

    it('should return at least one player for each role', () => {
      expect(getPlayersByRole(PlayerRole.Batsman).length).toBeGreaterThan(0);
      expect(getPlayersByRole(PlayerRole.Bowler).length).toBeGreaterThan(0);
      expect(getPlayersByRole(PlayerRole.AllRounder).length).toBeGreaterThan(0);
      expect(getPlayersByRole(PlayerRole.WicketKeeper).length).toBeGreaterThan(0);
    });
  });

  describe('getTopPlayers', () => {
    it('should return requested number of players', () => {
      expect(getTopPlayers(5).length).toBe(5);
      expect(getTopPlayers(10).length).toBe(10);
      expect(getTopPlayers(20).length).toBe(20);
    });

    it('should return players sorted by rating descending', () => {
      const top10 = getTopPlayers(10);

      for (let i = 0; i < top10.length - 1; i++) {
        expect(top10[i].rating).toBeGreaterThanOrEqual(top10[i + 1].rating);
      }
    });

    it('should return highest rated players', () => {
      const top5 = getTopPlayers(5);
      const allRatings = IPL_PLAYERS.map(p => p.rating).sort((a, b) => b - a);
      const top5Ratings = allRatings.slice(0, 5);

      top5.forEach(player => {
        expect(top5Ratings).toContain(player.rating);
      });
    });

    it('should not modify original array', () => {
      const originalFirst = IPL_PLAYERS[0];
      getTopPlayers(10);
      expect(IPL_PLAYERS[0]).toBe(originalFirst);
    });

    it('should handle edge cases', () => {
      expect(getTopPlayers(0).length).toBe(0);
      expect(getTopPlayers(1).length).toBe(1);
      
      // Requesting more than available should return all
      const all = getTopPlayers(1000);
      expect(all.length).toBe(IPL_PLAYERS.length);
    });
  });
});
