/**
 * Squad validation logic for IPL Auction Manager
 * Enforces IPL squad composition rules and budget constraints
 */

import { Player, SquadValidation } from '../models/types';
import { SQUAD_RULES } from '../models/constants';

export class SquadValidator {
  /**
   * Check if squad meets minimum requirements (>= 18 players)
   * @param squad - Array of players in the squad
   * @returns true if squad has at least 18 players, false otherwise
   */
  meetsMinimumRequirements(squad: Player[]): boolean {
    return squad.length >= SQUAD_RULES.MIN_PLAYERS;
  }

  /**
   * Check if squad can add another player
   * Validates against max squad size (25) and max overseas players (8)
   * @param squad - Current squad of players
   * @param player - Player to be added
   * @returns SquadValidation object with canAdd flag and optional reason/violatedRule
   */
  canAddPlayer(squad: Player[], player: Player): SquadValidation {
    // Check max squad size
    if (squad.length >= SQUAD_RULES.MAX_PLAYERS) {
      return {
        canAdd: false,
        reason: `Squad already has maximum ${SQUAD_RULES.MAX_PLAYERS} players`,
        violatedRule: 'MAX_SQUAD_SIZE',
      };
    }

    // Check max overseas players if the new player is overseas
    if (player.isOverseas) {
      const overseasCount = squad.filter((p) => p.isOverseas).length;
      if (overseasCount >= SQUAD_RULES.MAX_OVERSEAS) {
        return {
          canAdd: false,
          reason: `Squad already has maximum ${SQUAD_RULES.MAX_OVERSEAS} overseas players`,
          violatedRule: 'MAX_OVERSEAS',
        };
      }
    }

    return {
      canAdd: true,
    };
  }

  /**
   * Check if team has enough purse to meet minimum squad requirements
   * Calculates if remaining purse is sufficient to fill squad to minimum 18 players
   * @param purse - Current purse in Lakhs
   * @param currentSquadSize - Current number of players in squad
   * @returns true if team has enough budget to reach minimum squad size, false otherwise
   */
  hasMinimumBudget(purse: number, currentSquadSize: number): boolean {
    // If squad already meets minimum requirements, budget is sufficient
    if (currentSquadSize >= SQUAD_RULES.MIN_PLAYERS) {
      return true;
    }

    // Calculate remaining players needed
    const playersNeeded = SQUAD_RULES.MIN_PLAYERS - currentSquadSize;

    // Minimum viable bid is the base price (typically 20 Lakhs minimum in IPL)
    // We'll use a conservative estimate of 20 Lakhs per player
    const minimumBidPerPlayer = 20; // in Lakhs

    // Check if purse can cover minimum bids for remaining players
    const minimumBudgetNeeded = playersNeeded * minimumBidPerPlayer;

    return purse >= minimumBudgetNeeded;
  }
}
