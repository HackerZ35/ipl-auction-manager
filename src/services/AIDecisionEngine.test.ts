/**
 * AIDecisionEngine tests - Unit and property-based tests
 */

import * as fc from 'fast-check';
import { AIDecisionEngine } from './AIDecisionEngine';
import { Team, Player, AIStrategyProfile, PlayerRole } from '../models/types';

describe('AIDecisionEngine', () => {
  let engine: AIDecisionEngine;

  beforeEach(() => {
    engine = new AIDecisionEngine();
  });

  // ============================================================================
  // Property-Based Tests
  // ============================================================================

  describe('Property 11: AI valuation bounds', () => {
    // Feature: ipl-auction-manager, Property 11: AI valuation bounds
    // Validates: Requirements 7.1

    it('should calculate positive valuations that correlate with player rating', () => {
      // Generator for valid players with ratings 70-100
      const playerGenerator = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1 }),
        rating: fc.integer({ min: 70, max: 100 }),
        role: fc.constantFrom(...Object.values(PlayerRole)),
        nationality: fc.string({ minLength: 1 }),
        basePrice: fc.integer({ min: 20, max: 200 }),
        isOverseas: fc.boolean(),
      });

      // Generator for AI teams with strategy profiles
      const aiTeamGenerator = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1 }),
        purse: fc.integer({ min: 0, max: 10000 }),
        squad: fc.constant([] as Player[]),
        rtmCardsRemaining: fc.integer({ min: 0, max: 3 }),
        isUserControlled: fc.constant(false),
        strategyProfile: fc.constantFrom(...Object.values(AIStrategyProfile)),
      });

      fc.assert(
        fc.property(aiTeamGenerator, playerGenerator, (team, player) => {
          const valuation = engine.calculatePlayerValuation(team, player);

          // Valuation should be positive
          expect(valuation).toBeGreaterThan(0);

          // Valuation should be at least the base price
          expect(valuation).toBeGreaterThanOrEqual(player.basePrice);

          // Store valuations for correlation check
          return valuation > 0;
        }),
        { numRuns: 100 }
      );
    });

    it('should produce higher valuations for higher-rated players on average', () => {
      // Test correlation: higher ratings should generally produce higher valuations
      const teamGenerator = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1 }),
        purse: fc.integer({ min: 0, max: 10000 }),
        squad: fc.constant([] as Player[]),
        rtmCardsRemaining: fc.integer({ min: 0, max: 3 }),
        isUserControlled: fc.constant(false),
        strategyProfile: fc.constantFrom(...Object.values(AIStrategyProfile)),
      });

      const lowRatedPlayerGen = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1 }),
        rating: fc.integer({ min: 70, max: 80 }),
        role: fc.constantFrom(...Object.values(PlayerRole)),
        nationality: fc.string({ minLength: 1 }),
        basePrice: fc.constant(50), // Same base price for fair comparison
        isOverseas: fc.boolean(),
      });

      const highRatedPlayerGen = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1 }),
        rating: fc.integer({ min: 90, max: 100 }),
        role: fc.constantFrom(...Object.values(PlayerRole)),
        nationality: fc.string({ minLength: 1 }),
        basePrice: fc.constant(50), // Same base price for fair comparison
        isOverseas: fc.boolean(),
      });

      fc.assert(
        fc.property(
          teamGenerator,
          lowRatedPlayerGen,
          highRatedPlayerGen,
          (team, lowPlayer, highPlayer) => {
            // Calculate valuations multiple times to account for randomness
            const lowValuations: number[] = [];
            const highValuations: number[] = [];

            for (let i = 0; i < 10; i++) {
              lowValuations.push(
                engine.calculatePlayerValuation(team, lowPlayer)
              );
              highValuations.push(
                engine.calculatePlayerValuation(team, highPlayer)
              );
            }

            // Calculate averages
            const avgLow =
              lowValuations.reduce((a, b) => a + b, 0) / lowValuations.length;
            const avgHigh =
              highValuations.reduce((a, b) => a + b, 0) / highValuations.length;

            // Higher rated players should have higher average valuations
            expect(avgHigh).toBeGreaterThan(avgLow);

            return avgHigh > avgLow;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 13: AI valuation variation', () => {
    // Feature: ipl-auction-manager, Property 13: AI valuation variation
    // Validates: Requirements 7.4

    it('should produce different valuations for different strategy profiles', () => {
      const playerGenerator = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1 }),
        rating: fc.integer({ min: 70, max: 100 }),
        role: fc.constantFrom(...Object.values(PlayerRole)),
        nationality: fc.string({ minLength: 1 }),
        basePrice: fc.integer({ min: 20, max: 200 }),
        isOverseas: fc.boolean(),
      });

      // Generate two teams with substantially different strategy profiles
      // Filter to ensure strategies have meaningfully different multipliers
      const twoTeamsGenerator = fc
        .tuple(
          fc.constantFrom(...Object.values(AIStrategyProfile)),
          fc.constantFrom(...Object.values(AIStrategyProfile))
        )
        .filter(([s1, s2]) => {
          if (s1 === s2) return false;
          // Exclude pairs that are too similar (multiplier difference < 0.2)
          const params1 = {
            [AIStrategyProfile.Aggressive]: 1.3,
            [AIStrategyProfile.Conservative]: 0.8,
            [AIStrategyProfile.Balanced]: 1.0,
            [AIStrategyProfile.YouthFocused]: 0.9,
            [AIStrategyProfile.StarHunter]: 1.4,
            [AIStrategyProfile.ValueSeeker]: 0.85,
            [AIStrategyProfile.AllRounderFocus]: 1.1,
            [AIStrategyProfile.BowlingStrength]: 1.05,
          };
          const diff = Math.abs(params1[s1] - params1[s2]);
          return diff >= 0.3;
        })
        .map(([strategy1, strategy2]) => {
          const team1: Team = {
            id: 'team1',
            name: 'Team 1',
            purse: 10000,
            squad: [] as Player[],
            rtmCardsRemaining: 3,
            isUserControlled: false,
            strategyProfile: strategy1,
          };
          const team2: Team = {
            id: 'team2',
            name: 'Team 2',
            purse: 10000,
            squad: [] as Player[],
            rtmCardsRemaining: 3,
            isUserControlled: false,
            strategyProfile: strategy2,
          };
          return [team1, team2];
        });

      // Test that different strategies produce variation by sampling multiple players
      // Due to randomness and rounding, occasional collisions are possible, but they should be rare
      let differentCount = 0;
      const sampleSize = 50;

      for (let i = 0; i < sampleSize; i++) {
        fc.assert(
          fc.property(twoTeamsGenerator, playerGenerator, ([team1, team2], player) => {
            // Clear cache to get fresh valuations
            engine.clearValuationCache();

            // Calculate valuations once per team (they are now cached)
            const val1 = engine.calculatePlayerValuation(team1, player);
            const val2 = engine.calculatePlayerValuation(team2, player);

            if (val1 !== val2) {
              differentCount++;
            }

            // Always return true - we're just counting
            return true;
          }),
          { numRuns: 1 }
        );
      }

      // At least 90% of valuations should be different
      expect(differentCount / sampleSize).toBeGreaterThanOrEqual(0.9);
    });
  });

  describe('Property 12: AI bidding ceiling', () => {
    // Feature: ipl-auction-manager, Property 12: AI bidding ceiling
    // Validates: Requirements 7.3

    it('should never bid above hidden valuation', () => {
      const playerGenerator = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1 }),
        rating: fc.integer({ min: 70, max: 100 }),
        role: fc.constantFrom(...Object.values(PlayerRole)),
        nationality: fc.string({ minLength: 1 }),
        basePrice: fc.integer({ min: 20, max: 200 }),
        isOverseas: fc.boolean(),
      });

      const aiTeamGenerator = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1 }),
        purse: fc.integer({ min: 1000, max: 10000 }), // Ensure sufficient purse
        squad: fc.constant([] as Player[]),
        rtmCardsRemaining: fc.integer({ min: 0, max: 3 }),
        isUserControlled: fc.constant(false),
        strategyProfile: fc.constantFrom(...Object.values(AIStrategyProfile)),
      });

      // Generator for current bid amounts
      const currentBidGenerator = fc.integer({ min: 0, max: 500 });

      fc.assert(
        fc.property(
          aiTeamGenerator,
          playerGenerator,
          currentBidGenerator,
          (team, player, currentBid) => {
            // Test the property: if shouldBid returns true, then getNextBid should not exceed
            // the valuation that would be calculated for this player
            const shouldBid = engine.shouldBid(team, player, currentBid);

            if (shouldBid) {
              const nextBid = engine.getNextBid(team, currentBid);
              
              // Calculate multiple valuations to get a range (due to randomness)
              const valuations: number[] = [];
              for (let i = 0; i < 10; i++) {
                valuations.push(engine.calculatePlayerValuation(team, player));
              }
              const minValuation = Math.min(...valuations);

              // The next bid should not exceed even the minimum valuation
              expect(nextBid).toBeLessThanOrEqual(minValuation);
            }

            // Also test that once we're at or above a reasonable valuation, AI stops bidding
            // Calculate average valuation
            const valuations: number[] = [];
            for (let i = 0; i < 10; i++) {
              valuations.push(engine.calculatePlayerValuation(team, player));
            }
            const maxValuation = Math.max(...valuations);

            // If current bid is already above max possible valuation, AI should not bid
            if (currentBid >= maxValuation) {
              expect(shouldBid).toBe(false);
            }

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // ============================================================================
  // Unit Tests
  // ============================================================================

  describe('Unit Tests', () => {
    describe('calculatePlayerValuation', () => {
      it('should throw error if team has no strategy profile', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: undefined,
        };

        const player: Player = {
          id: 'player1',
          name: 'Player 1',
          rating: 85,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 50,
          isOverseas: false,
        };

        expect(() => engine.calculatePlayerValuation(team, player)).toThrow(
          'Team must have a strategy profile'
        );
      });

      it('should produce different valuations for different strategies', () => {
        const player: Player = {
          id: 'player1',
          name: 'Player 1',
          rating: 85,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 50,
          isOverseas: false,
        };

        const aggressiveTeam: Team = {
          id: 'team1',
          name: 'Aggressive Team',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Aggressive,
        };

        const conservativeTeam: Team = {
          id: 'team2',
          name: 'Conservative Team',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Conservative,
        };

        // Calculate multiple times and average to account for randomness
        const aggressiveVals: number[] = [];
        const conservativeVals: number[] = [];

        for (let i = 0; i < 20; i++) {
          aggressiveVals.push(engine.calculatePlayerValuation(aggressiveTeam, player));
          conservativeVals.push(engine.calculatePlayerValuation(conservativeTeam, player));
        }

        const avgAggressive = aggressiveVals.reduce((a, b) => a + b, 0) / aggressiveVals.length;
        const avgConservative = conservativeVals.reduce((a, b) => a + b, 0) / conservativeVals.length;

        // Aggressive should value players higher than Conservative
        expect(avgAggressive).toBeGreaterThan(avgConservative);
      });
    });

    describe('shouldBid', () => {
      it('should not bid if squad is full (25 players)', () => {
        const fullSquad: Player[] = Array(25).fill(null).map((_, i) => ({
          id: `player${i}`,
          name: `Player ${i}`,
          rating: 75,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 50,
          isOverseas: false,
        }));

        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: fullSquad,
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        const player: Player = {
          id: 'newplayer',
          name: 'New Player',
          rating: 90,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 50,
          isOverseas: false,
        };

        expect(engine.shouldBid(team, player, 50)).toBe(false);
      });

      it('should not bid if overseas limit reached (8 overseas)', () => {
        const overseasSquad: Player[] = Array(8).fill(null).map((_, i) => ({
          id: `player${i}`,
          name: `Player ${i}`,
          rating: 75,
          role: PlayerRole.Batsman,
          nationality: 'Australia',
          basePrice: 50,
          isOverseas: true,
        }));

        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: overseasSquad,
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        const overseasPlayer: Player = {
          id: 'newplayer',
          name: 'New Overseas Player',
          rating: 90,
          role: PlayerRole.Batsman,
          nationality: 'England',
          basePrice: 50,
          isOverseas: true,
        };

        expect(engine.shouldBid(team, overseasPlayer, 50)).toBe(false);
      });

      it('should not bid if insufficient purse', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10, // Only 10 Lakhs remaining
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        const player: Player = {
          id: 'player1',
          name: 'Player 1',
          rating: 85,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 50,
          isOverseas: false,
        };

        // Current bid is 50, next bid would be 55 (50 + 5)
        expect(engine.shouldBid(team, player, 50)).toBe(false);
      });
    });

    describe('shouldUseRTM', () => {
      it('should not use RTM if no cards remaining', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 0,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        const player: Player = {
          id: 'player1',
          name: 'Player 1',
          rating: 95,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 50,
          isOverseas: false,
        };

        expect(engine.shouldUseRTM(team, player, 100)).toBe(false);
      });

      it('should not use RTM if insufficient purse', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 50, // Only 50 Lakhs
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        const player: Player = {
          id: 'player1',
          name: 'Player 1',
          rating: 95,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 50,
          isOverseas: false,
        };

        expect(engine.shouldUseRTM(team, player, 100)).toBe(false);
      });

      it('should not use RTM if team has no strategy profile', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: undefined,
        };

        const player: Player = {
          id: 'player1',
          name: 'Player 1',
          rating: 95,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 50,
          isOverseas: false,
        };

        expect(engine.shouldUseRTM(team, player, 100)).toBe(false);
      });
    });

    describe('getNextBid', () => {
      it('should calculate correct next bid for slab 1 (0-100)', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        expect(engine.getNextBid(team, 0)).toBe(5);
        expect(engine.getNextBid(team, 50)).toBe(55);
        expect(engine.getNextBid(team, 95)).toBe(100);
      });

      it('should calculate correct next bid for slab 2 (100-200)', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        expect(engine.getNextBid(team, 100)).toBe(110);
        expect(engine.getNextBid(team, 150)).toBe(160);
        expect(engine.getNextBid(team, 190)).toBe(200);
      });

      it('should calculate correct next bid for slab 3 (200-500)', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        expect(engine.getNextBid(team, 200)).toBe(220);
        expect(engine.getNextBid(team, 300)).toBe(320);
        expect(engine.getNextBid(team, 480)).toBe(500);
      });

      it('should calculate correct next bid for slab 4 (500+)', () => {
        const team: Team = {
          id: 'team1',
          name: 'Team 1',
          purse: 10000,
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: false,
          strategyProfile: AIStrategyProfile.Balanced,
        };

        expect(engine.getNextBid(team, 500)).toBe(525);
        expect(engine.getNextBid(team, 1000)).toBe(1025);
      });
    });
  });
});
