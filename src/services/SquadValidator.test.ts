/**
 * Tests for SquadValidator
 */

import * as fc from 'fast-check';
import { SquadValidator } from './SquadValidator';
import { Player, PlayerRole } from '../models/types';
import { SQUAD_RULES } from '../models/constants';

describe('SquadValidator', () => {
  let validator: SquadValidator;

  beforeEach(() => {
    validator = new SquadValidator();
  });

  // Helper function to create a player
  const createPlayer = (id: string, isOverseas: boolean = false): Player => ({
    id,
    name: `Player ${id}`,
    rating: 80,
    role: PlayerRole.Batsman,
    nationality: isOverseas ? 'Australia' : 'India',
    basePrice: 20,
    isOverseas,
  });

  describe('Unit Tests - Boundary Cases', () => {
    describe('Squad Size Boundaries', () => {
      it('should reject squad with exactly 17 players as not meeting minimum', () => {
        const squad = Array.from({ length: 17 }, (_, i) => createPlayer(`p${i}`));
        expect(validator.meetsMinimumRequirements(squad)).toBe(false);
      });

      it('should accept squad with exactly 18 players as meeting minimum', () => {
        const squad = Array.from({ length: 18 }, (_, i) => createPlayer(`p${i}`));
        expect(validator.meetsMinimumRequirements(squad)).toBe(true);
      });

      it('should allow adding player to squad with exactly 24 players', () => {
        const squad = Array.from({ length: 24 }, (_, i) => createPlayer(`p${i}`));
        const newPlayer = createPlayer('new-player');
        const validation = validator.canAddPlayer(squad, newPlayer);
        expect(validation.canAdd).toBe(true);
      });

      it('should reject adding player to squad with exactly 25 players', () => {
        const squad = Array.from({ length: 25 }, (_, i) => createPlayer(`p${i}`));
        const newPlayer = createPlayer('new-player');
        const validation = validator.canAddPlayer(squad, newPlayer);
        expect(validation.canAdd).toBe(false);
        expect(validation.violatedRule).toBe('MAX_SQUAD_SIZE');
      });

      it('should reject adding player to squad with 26 players (edge case)', () => {
        const squad = Array.from({ length: 26 }, (_, i) => createPlayer(`p${i}`));
        const newPlayer = createPlayer('new-player');
        const validation = validator.canAddPlayer(squad, newPlayer);
        expect(validation.canAdd).toBe(false);
        expect(validation.violatedRule).toBe('MAX_SQUAD_SIZE');
      });
    });

    describe('Overseas Player Boundaries', () => {
      it('should allow adding overseas player when squad has exactly 7 overseas players', () => {
        const squad = [
          ...Array.from({ length: 7 }, (_, i) => createPlayer(`overseas${i}`, true)),
          ...Array.from({ length: 10 }, (_, i) => createPlayer(`indian${i}`, false)),
        ];
        const newOverseasPlayer = createPlayer('new-overseas', true);
        const validation = validator.canAddPlayer(squad, newOverseasPlayer);
        expect(validation.canAdd).toBe(true);
      });

      it('should reject adding overseas player when squad has exactly 8 overseas players', () => {
        const squad = [
          ...Array.from({ length: 8 }, (_, i) => createPlayer(`overseas${i}`, true)),
          ...Array.from({ length: 10 }, (_, i) => createPlayer(`indian${i}`, false)),
        ];
        const newOverseasPlayer = createPlayer('new-overseas', true);
        const validation = validator.canAddPlayer(squad, newOverseasPlayer);
        expect(validation.canAdd).toBe(false);
        expect(validation.violatedRule).toBe('MAX_OVERSEAS');
      });

      it('should reject adding overseas player when squad has 9 overseas players (edge case)', () => {
        const squad = [
          ...Array.from({ length: 9 }, (_, i) => createPlayer(`overseas${i}`, true)),
          ...Array.from({ length: 10 }, (_, i) => createPlayer(`indian${i}`, false)),
        ];
        const newOverseasPlayer = createPlayer('new-overseas', true);
        const validation = validator.canAddPlayer(squad, newOverseasPlayer);
        expect(validation.canAdd).toBe(false);
        expect(validation.violatedRule).toBe('MAX_OVERSEAS');
      });

      it('should allow adding Indian player even when squad has 8 overseas players', () => {
        const squad = [
          ...Array.from({ length: 8 }, (_, i) => createPlayer(`overseas${i}`, true)),
          ...Array.from({ length: 10 }, (_, i) => createPlayer(`indian${i}`, false)),
        ];
        const newIndianPlayer = createPlayer('new-indian', false);
        const validation = validator.canAddPlayer(squad, newIndianPlayer);
        expect(validation.canAdd).toBe(true);
      });
    });

    describe('Minimum Budget Edge Cases', () => {
      it('should return true when squad already has 18 players regardless of purse', () => {
        expect(validator.hasMinimumBudget(0, 18)).toBe(true);
        expect(validator.hasMinimumBudget(100, 18)).toBe(true);
        expect(validator.hasMinimumBudget(10000, 18)).toBe(true);
      });

      it('should return true when squad has more than 18 players regardless of purse', () => {
        expect(validator.hasMinimumBudget(0, 20)).toBe(true);
        expect(validator.hasMinimumBudget(0, 25)).toBe(true);
      });

      it('should return false when purse is insufficient for remaining players', () => {
        // Need 18 players, have 0, need 18 * 20 = 360 Lakhs minimum
        expect(validator.hasMinimumBudget(300, 0)).toBe(false);
        
        // Need 18 players, have 10, need 8 * 20 = 160 Lakhs minimum
        expect(validator.hasMinimumBudget(150, 10)).toBe(false);
      });

      it('should return true when purse is exactly sufficient for remaining players', () => {
        // Need 18 players, have 0, need 18 * 20 = 360 Lakhs minimum
        expect(validator.hasMinimumBudget(360, 0)).toBe(true);
        
        // Need 18 players, have 10, need 8 * 20 = 160 Lakhs minimum
        expect(validator.hasMinimumBudget(160, 10)).toBe(true);
      });

      it('should return true when purse exceeds minimum requirement', () => {
        // Need 18 players, have 0, need 18 * 20 = 360 Lakhs minimum
        expect(validator.hasMinimumBudget(500, 0)).toBe(true);
        
        // Need 18 players, have 17, need 1 * 20 = 20 Lakhs minimum
        expect(validator.hasMinimumBudget(100, 17)).toBe(true);
      });

      it('should handle edge case of 17 players with exactly minimum budget', () => {
        // Need 1 more player, need 1 * 20 = 20 Lakhs minimum
        expect(validator.hasMinimumBudget(20, 17)).toBe(true);
        expect(validator.hasMinimumBudget(19, 17)).toBe(false);
      });
    });
  });

  describe('Property Tests', () => {
    // Feature: ipl-auction-manager, Property 3: Squad validation comprehensiveness
    // Validates: Requirements 2.1, 2.2, 2.3, 2.4
    it('should validate squad size (18-25) and overseas limit (8) comprehensively', () => {
      // Generator for valid players
      const playerGenerator = fc.record({
        id: fc.uuid(),
        name: fc.string({ minLength: 1, maxLength: 30 }),
        rating: fc.integer({ min: 70, max: 100 }),
        role: fc.constantFrom(
          PlayerRole.Batsman,
          PlayerRole.Bowler,
          PlayerRole.AllRounder,
          PlayerRole.WicketKeeper
        ),
        nationality: fc.string({ minLength: 1, maxLength: 20 }),
        basePrice: fc.integer({ min: 20, max: 200 }),
        isOverseas: fc.boolean(),
      });

      fc.assert(
        fc.property(
          fc.array(playerGenerator, { minLength: 0, maxLength: 30 }), // Generate squads of various sizes
          playerGenerator, // Player to add
          (squad, playerToAdd) => {
            const currentSize = squad.length;
            const overseasCount = squad.filter((p) => p.isOverseas).length;

            // Test 1: meetsMinimumRequirements checks >= 18 players
            const meetsMin = validator.meetsMinimumRequirements(squad);
            expect(meetsMin).toBe(currentSize >= SQUAD_RULES.MIN_PLAYERS);

            // Test 2: canAddPlayer checks max 25 players
            const validation = validator.canAddPlayer(squad, playerToAdd);

            if (currentSize >= SQUAD_RULES.MAX_PLAYERS) {
              // Should reject if squad already has 25 players
              expect(validation.canAdd).toBe(false);
              expect(validation.violatedRule).toBe('MAX_SQUAD_SIZE');
              expect(validation.reason).toContain('maximum');
            } else if (playerToAdd.isOverseas && overseasCount >= SQUAD_RULES.MAX_OVERSEAS) {
              // Should reject if adding overseas player would exceed limit
              expect(validation.canAdd).toBe(false);
              expect(validation.violatedRule).toBe('MAX_OVERSEAS');
              expect(validation.reason).toContain('overseas');
            } else {
              // Should accept if both constraints are satisfied
              expect(validation.canAdd).toBe(true);
              expect(validation.reason).toBeUndefined();
              expect(validation.violatedRule).toBeUndefined();
            }

            // Test 3: Verify all three constraints are evaluated together
            // This is implicit in the canAddPlayer logic - it checks both squad size and overseas count
            // The meetsMinimumRequirements is a separate check for the lower bound
          }
        ),
        { numRuns: 100 }
      );
    });

    // Feature: ipl-auction-manager, Property 4: Minimum budget enforcement
    // Validates: Requirements 2.5
    it('should enforce minimum budget requirements for completing squad', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 10000 }), // Current purse in Lakhs
          fc.integer({ min: 0, max: 25 }), // Current squad size
          (purse, currentSquadSize) => {
            const hasMinBudget = validator.hasMinimumBudget(purse, currentSquadSize);

            // If squad already meets minimum requirements (>= 18), budget is always sufficient
            if (currentSquadSize >= SQUAD_RULES.MIN_PLAYERS) {
              expect(hasMinBudget).toBe(true);
            } else {
              // Calculate if purse is sufficient to reach minimum squad size
              const playersNeeded = SQUAD_RULES.MIN_PLAYERS - currentSquadSize;
              const minimumBidPerPlayer = 20; // Minimum viable bid in Lakhs
              const minimumBudgetNeeded = playersNeeded * minimumBidPerPlayer;

              if (purse >= minimumBudgetNeeded) {
                expect(hasMinBudget).toBe(true);
              } else {
                expect(hasMinBudget).toBe(false);
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
