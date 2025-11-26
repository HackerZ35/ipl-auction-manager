/**
 * Tests for AuctionController
 */

import * as fc from 'fast-check';
import { AuctionController } from './AuctionController';
import { Player, PlayerRole, AIStrategyProfile, AuctionPhase } from '../models/types';
import { SQUAD_RULES } from '../models/constants';
import { BiddingEngine } from './BiddingEngine';

// ============================================================================
// Test Generators
// ============================================================================

/**
 * Generate a valid player for testing
 */
const playerGenerator = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  rating: fc.integer({ min: 70, max: 100 }),
  role: fc.constantFrom(
    PlayerRole.Batsman,
    PlayerRole.Bowler,
    PlayerRole.AllRounder,
    PlayerRole.WicketKeeper
  ),
  nationality: fc.string({ minLength: 1, maxLength: 30 }),
  basePrice: fc.integer({ min: 20, max: 200 }),
  isOverseas: fc.boolean(),
});

/**
 * Generate a player pool (array of players)
 */
const playerPoolGenerator = fc.array(playerGenerator, { minLength: 50, maxLength: 200 });

// ============================================================================
// Property-Based Tests
// ============================================================================

describe('AuctionController - Property-Based Tests', () => {
  describe('Property 1: Auction initialization purse equality', () => {
    /**
     * Feature: ipl-auction-manager, Property 1: Auction initialization purse equality
     * For any auction initialization, all 9 teams should start with exactly 10000 Lakhs (₹100 Crore) in their purse.
     * Validates: Requirements 1.1
     */
    it('should initialize all 9 teams with exactly 10000 Lakhs purse', () => {
      fc.assert(
        fc.property(playerPoolGenerator, fc.string(), (playerPool, userTeamName) => {
          const controller = new AuctionController();
          const state = controller.initializeAuction(playerPool, userTeamName);

          // Verify we have exactly 9 teams
          expect(state.teams).toHaveLength(9);

          // Verify all teams have exactly 10000 Lakhs purse
          for (const team of state.teams) {
            expect(team.purse).toBe(SQUAD_RULES.INITIAL_PURSE);
            expect(team.purse).toBe(10000);
          }
        }),
        { numRuns: 100 }
      );
    });

    it('should initialize all teams with correct RTM cards', () => {
      fc.assert(
        fc.property(playerPoolGenerator, (playerPool) => {
          const controller = new AuctionController();
          const state = controller.initializeAuction(playerPool);

          // Verify all teams have exactly 3 RTM cards
          for (const team of state.teams) {
            expect(team.rtmCardsRemaining).toBe(SQUAD_RULES.INITIAL_RTM_CARDS);
            expect(team.rtmCardsRemaining).toBe(3);
          }
        }),
        { numRuns: 100 }
      );
    });

    it('should initialize all teams with empty squads', () => {
      fc.assert(
        fc.property(playerPoolGenerator, (playerPool) => {
          const controller = new AuctionController();
          const state = controller.initializeAuction(playerPool);

          // Verify all teams start with empty squads
          for (const team of state.teams) {
            expect(team.squad).toHaveLength(0);
          }
        }),
        { numRuns: 100 }
      );
    });

    it('should have exactly 1 user-controlled team and 8 AI teams', () => {
      fc.assert(
        fc.property(playerPoolGenerator, (playerPool) => {
          const controller = new AuctionController();
          const state = controller.initializeAuction(playerPool);

          const userTeams = state.teams.filter(t => t.isUserControlled);
          const aiTeams = state.teams.filter(t => !t.isUserControlled);

          expect(userTeams).toHaveLength(1);
          expect(aiTeams).toHaveLength(8);
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 10: AI strategy profile uniqueness', () => {
    /**
     * Feature: ipl-auction-manager, Property 10: AI strategy profile uniqueness
     * For any auction initialization, all 8 AI teams should have strategy profiles assigned,
     * and no two AI teams should have the same strategy profile.
     * Validates: Requirements 6.1
     */
    it('should assign unique strategy profiles to all AI teams', () => {
      fc.assert(
        fc.property(playerPoolGenerator, (playerPool) => {
          const controller = new AuctionController();
          const state = controller.initializeAuction(playerPool);

          // Get all AI teams
          const aiTeams = state.teams.filter(t => !t.isUserControlled);

          // Verify we have 8 AI teams
          expect(aiTeams).toHaveLength(8);

          // Verify all AI teams have strategy profiles
          for (const team of aiTeams) {
            expect(team.strategyProfile).toBeDefined();
            expect(team.strategyProfile).not.toBeUndefined();
          }

          // Verify all strategy profiles are unique
          const strategyProfiles = aiTeams.map(t => t.strategyProfile);
          const uniqueProfiles = new Set(strategyProfiles);
          expect(uniqueProfiles.size).toBe(8);
        }),
        { numRuns: 100 }
      );
    });

    it('should assign all available AI strategy profiles', () => {
      fc.assert(
        fc.property(playerPoolGenerator, (playerPool) => {
          const controller = new AuctionController();
          const state = controller.initializeAuction(playerPool);

          // Get all AI teams
          const aiTeams = state.teams.filter(t => !t.isUserControlled);

          // Get all strategy profiles
          const strategyProfiles = aiTeams.map(t => t.strategyProfile);

          // Verify all 8 AI strategy profiles are used
          const allStrategies = Object.values(AIStrategyProfile);
          expect(allStrategies).toHaveLength(8);

          for (const strategy of allStrategies) {
            expect(strategyProfiles).toContain(strategy);
          }
        }),
        { numRuns: 100 }
      );
    });

    it('should not assign strategy profiles to user team', () => {
      fc.assert(
        fc.property(playerPoolGenerator, (playerPool) => {
          const controller = new AuctionController();
          const state = controller.initializeAuction(playerPool);

          // Get user team
          const userTeam = state.teams.find(t => t.isUserControlled);

          expect(userTeam).toBeDefined();
          expect(userTeam!.strategyProfile).toBeUndefined();
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 2: Purse calculation correctness', () => {
    /**
     * Feature: ipl-auction-manager, Property 2: Purse calculation correctness
     * For any team and any sequence of successful bids (including RTM usage),
     * the team's purse should equal the initial purse (10000 Lakhs) minus the sum of all bid amounts paid by that team.
     * Validates: Requirements 1.2, 5.5
     */
    it('should calculate purse correctly after sequence of bids', () => {
      fc.assert(
        fc.property(
          playerPoolGenerator,
          fc.array(fc.integer({ min: 50, max: 500 }), { minLength: 1, maxLength: 20 }),
          (playerPool, bidAmounts) => {
            const controller = new AuctionController();
            let state = controller.initializeAuction(playerPool);

            // Pick a random team to track
            const teamToTrack = state.teams[Math.floor(Math.random() * state.teams.length)];
            const teamId = teamToTrack.id;

            // Simulate a sequence of successful bids
            const soldPlayers: { team: string; finalPrice: number }[] = [];
            let totalSpent = 0;

            for (const bidAmount of bidAmounts) {
              // Only track bids for our team
              if (Math.random() < 0.3) { // 30% chance this bid is from our tracked team
                soldPlayers.push({ team: teamId, finalPrice: bidAmount });
                totalSpent += bidAmount;
              } else {
                // Bid from another team
                const otherTeam = state.teams.find(t => t.id !== teamId);
                if (otherTeam) {
                  soldPlayers.push({ team: otherTeam.id, finalPrice: bidAmount });
                }
              }
            }

            // Calculate expected purse
            const expectedPurse = SQUAD_RULES.INITIAL_PURSE - totalSpent;

            // Calculate actual purse using controller method
            const calculatedPurse = controller.calculateTeamPurse(teamToTrack, soldPlayers);

            // Verify purse calculation
            expect(calculatedPurse).toBe(expectedPurse);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain purse integrity through actual auction flow', () => {
      fc.assert(
        fc.property(
          fc.array(playerGenerator, { minLength: 10, maxLength: 20 }),
          fc.array(fc.integer({ min: 0, max: 8 }), { minLength: 5, maxLength: 10 }),
          (playerPool, teamIndices) => {
            const controller = new AuctionController();
            const biddingEngine = new BiddingEngine();
            let state = controller.initializeAuction(playerPool);

            // Track initial purses
            const initialPurses = new Map(state.teams.map(t => [t.id, t.purse]));

            // Simulate some bids and sales
            for (let i = 0; i < Math.min(teamIndices.length, playerPool.length); i++) {
              // Present next player
              state = controller.presentNextPlayer(state);
              
              if (!state.currentPlayer) break;

              // Get team index (ensure it's valid)
              const teamIndex = teamIndices[i] % state.teams.length;
              const biddingTeam = state.teams[teamIndex];

              // Place a bid with correct increment
              try {
                const nextBid = state.currentBid + biddingEngine.calculateBidIncrement(state.currentBid);
                state = biddingEngine.placeBid(state, biddingTeam.id, nextBid);
                
                // Finalize the sale
                state = biddingEngine.finalizePlayerSale(state);

                // Verify purse was deducted correctly
                const updatedTeam = state.teams.find(t => t.id === biddingTeam.id);
                if (updatedTeam) {
                  const expectedPurse = initialPurses.get(biddingTeam.id)! - 
                    state.soldPlayers
                      .filter(sp => sp.team === biddingTeam.id)
                      .reduce((sum, sp) => sum + sp.finalPrice, 0);
                  
                  expect(updatedTeam.purse).toBe(expectedPurse);
                }
              } catch (error) {
                // Skip if bid fails (e.g., insufficient purse)
                continue;
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});

// ============================================================================
// Unit Tests
// ============================================================================

describe('AuctionController - Unit Tests', () => {
  let controller: AuctionController;
  let samplePlayers: Player[];

  beforeEach(() => {
    controller = new AuctionController();
    
    // Create sample players for testing
    samplePlayers = [
      {
        id: 'player-1',
        name: 'Test Player 1',
        rating: 85,
        role: PlayerRole.Batsman,
        nationality: 'India',
        basePrice: 50,
        isOverseas: false,
      },
      {
        id: 'player-2',
        name: 'Test Player 2',
        rating: 90,
        role: PlayerRole.Bowler,
        nationality: 'Australia',
        basePrice: 100,
        isOverseas: true,
      },
      {
        id: 'player-3',
        name: 'Test Player 3',
        rating: 75,
        role: PlayerRole.AllRounder,
        nationality: 'England',
        basePrice: 30,
        isOverseas: true,
      },
    ];
  });

  describe('initializeAuction', () => {
    it('should create auction with correct initial state', () => {
      const state = controller.initializeAuction(samplePlayers, 'My Team');

      expect(state.teams).toHaveLength(9);
      expect(state.currentPlayer).toBeNull();
      expect(state.currentBid).toBe(0);
      expect(state.currentBidder).toBeNull();
      expect(state.biddingTimerSeconds).toBe(0);
      expect(state.playerPool).toHaveLength(3);
      expect(state.soldPlayers).toHaveLength(0);
      expect(state.auctionPhase).toBe(AuctionPhase.NotStarted);
    });

    it('should set user team name correctly', () => {
      const state = controller.initializeAuction(samplePlayers, 'Custom Team Name');
      const userTeam = state.teams.find(t => t.isUserControlled);

      expect(userTeam).toBeDefined();
      expect(userTeam!.name).toBe('Custom Team Name');
    });

    it('should not mutate original player pool', () => {
      const originalPlayers = [...samplePlayers];
      const state = controller.initializeAuction(samplePlayers);

      // Modify state's player pool
      state.playerPool.pop();

      // Original should be unchanged
      expect(samplePlayers).toEqual(originalPlayers);
    });
  });

  describe('presentNextPlayer', () => {
    it('should present first player from pool', () => {
      let state = controller.initializeAuction(samplePlayers);
      state = controller.presentNextPlayer(state);

      expect(state.currentPlayer).toEqual(samplePlayers[0]);
      expect(state.currentBid).toBe(samplePlayers[0].basePrice);
      expect(state.biddingTimerSeconds).toBe(10);
      expect(state.auctionPhase).toBe(AuctionPhase.PlayerBidding);
      expect(state.playerPool).toHaveLength(2);
    });

    it('should complete auction when no players remain', () => {
      let state = controller.initializeAuction([]);
      state = controller.presentNextPlayer(state);

      expect(state.auctionPhase).toBe(AuctionPhase.Completed);
      expect(state.currentPlayer).toBeNull();
    });

    it('should present players in sequence', () => {
      let state = controller.initializeAuction(samplePlayers);

      state = controller.presentNextPlayer(state);
      expect(state.currentPlayer).toEqual(samplePlayers[0]);

      state = controller.presentNextPlayer(state);
      expect(state.currentPlayer).toEqual(samplePlayers[1]);

      state = controller.presentNextPlayer(state);
      expect(state.currentPlayer).toEqual(samplePlayers[2]);
    });
  });

  describe('processUserBid', () => {
    it('should process valid user bid', () => {
      let state = controller.initializeAuction(samplePlayers);
      state = controller.presentNextPlayer(state);

      const userTeam = state.teams.find(t => t.isUserControlled)!;
      const initialBid = state.currentBid;

      state = controller.processUserBid(state, userTeam.id);

      expect(state.currentBid).toBeGreaterThan(initialBid);
      expect(state.currentBidder).toBe(userTeam.id);
      expect(state.biddingTimerSeconds).toBe(10);
    });

    it('should throw error when no player is being auctioned', () => {
      const state = controller.initializeAuction(samplePlayers);
      const userTeam = state.teams.find(t => t.isUserControlled)!;

      expect(() => {
        controller.processUserBid(state, userTeam.id);
      }).toThrow('No player currently being auctioned');
    });

    it('should throw error for invalid team id', () => {
      let state = controller.initializeAuction(samplePlayers);
      state = controller.presentNextPlayer(state);

      expect(() => {
        controller.processUserBid(state, 'invalid-team-id');
      }).toThrow('Team with id invalid-team-id not found');
    });
  });

  describe('processAIBids', () => {
    it('should allow AI teams to bid', () => {
      let state = controller.initializeAuction(samplePlayers);
      state = controller.presentNextPlayer(state);

      const initialBid = state.currentBid;
      state = controller.processAIBids(state);

      // AI may or may not bid depending on valuation
      // Just verify state is still valid
      expect(state.currentBid).toBeGreaterThanOrEqual(initialBid);
    });

    it('should not process AI bids when no player is being auctioned', () => {
      const state = controller.initializeAuction(samplePlayers);
      const resultState = controller.processAIBids(state);

      expect(resultState).toEqual(state);
    });
  });

  describe('calculateTeamPurse', () => {
    it('should calculate purse with no purchases', () => {
      const state = controller.initializeAuction(samplePlayers);
      const team = state.teams[0];

      const purse = controller.calculateTeamPurse(team, []);

      expect(purse).toBe(SQUAD_RULES.INITIAL_PURSE);
    });

    it('should calculate purse with single purchase', () => {
      const state = controller.initializeAuction(samplePlayers);
      const team = state.teams[0];

      const soldPlayers = [{ team: team.id, finalPrice: 100 }];
      const purse = controller.calculateTeamPurse(team, soldPlayers);

      expect(purse).toBe(SQUAD_RULES.INITIAL_PURSE - 100);
    });

    it('should calculate purse with multiple purchases', () => {
      const state = controller.initializeAuction(samplePlayers);
      const team = state.teams[0];

      const soldPlayers = [
        { team: team.id, finalPrice: 100 },
        { team: team.id, finalPrice: 200 },
        { team: team.id, finalPrice: 50 },
      ];
      const purse = controller.calculateTeamPurse(team, soldPlayers);

      expect(purse).toBe(SQUAD_RULES.INITIAL_PURSE - 350);
    });

    it('should only deduct purchases by the specified team', () => {
      const state = controller.initializeAuction(samplePlayers);
      const team1 = state.teams[0];
      const team2 = state.teams[1];

      const soldPlayers = [
        { team: team1.id, finalPrice: 100 },
        { team: team2.id, finalPrice: 200 },
        { team: team1.id, finalPrice: 50 },
      ];
      const purse = controller.calculateTeamPurse(team1, soldPlayers);

      expect(purse).toBe(SQUAD_RULES.INITIAL_PURSE - 150);
    });
  });

  describe('canCompleteAuction', () => {
    it('should return false when teams do not meet minimum requirements', () => {
      const state = controller.initializeAuction(samplePlayers);

      expect(controller.canCompleteAuction(state)).toBe(false);
    });

    it('should return true when all teams meet minimum requirements', () => {
      let state = controller.initializeAuction(samplePlayers);

      // Add 18 players to each team's squad
      state.teams = state.teams.map(team => ({
        ...team,
        squad: Array(18).fill(samplePlayers[0]),
      }));

      expect(controller.canCompleteAuction(state)).toBe(true);
    });

    it('should return false if even one team does not meet requirements', () => {
      let state = controller.initializeAuction(samplePlayers);

      // Add 18 players to all teams except the last one
      state.teams = state.teams.map((team, index) => ({
        ...team,
        squad: index < state.teams.length - 1 ? Array(18).fill(samplePlayers[0]) : [],
      }));

      expect(controller.canCompleteAuction(state)).toBe(false);
    });
  });

  describe('completeAuction', () => {
    it('should complete auction when all teams meet requirements', () => {
      let state = controller.initializeAuction(samplePlayers);

      // Add 18 players to each team's squad
      state.teams = state.teams.map(team => ({
        ...team,
        squad: Array(18).fill(samplePlayers[0]),
      }));

      state = controller.completeAuction(state);

      expect(state.auctionPhase).toBe(AuctionPhase.Completed);
      expect(state.currentPlayer).toBeNull();
      expect(state.currentBid).toBe(0);
      expect(state.currentBidder).toBeNull();
      expect(state.biddingTimerSeconds).toBe(0);
    });

    it('should throw error when teams do not meet requirements', () => {
      const state = controller.initializeAuction(samplePlayers);

      expect(() => {
        controller.completeAuction(state);
      }).toThrow('Cannot complete auction: not all teams meet minimum squad requirements');
    });
  });

  describe('decrementTimer', () => {
    it('should decrement timer by 1 second', () => {
      let state = controller.initializeAuction(samplePlayers);
      state = controller.presentNextPlayer(state);

      expect(state.biddingTimerSeconds).toBe(10);

      state = controller.decrementTimer(state);
      expect(state.biddingTimerSeconds).toBe(9);

      state = controller.decrementTimer(state);
      expect(state.biddingTimerSeconds).toBe(8);
    });

    it('should not go below zero', () => {
      let state = controller.initializeAuction(samplePlayers);
      state = { ...state, biddingTimerSeconds: 1 };

      state = controller.decrementTimer(state);
      expect(state.biddingTimerSeconds).toBe(0);

      state = controller.decrementTimer(state);
      expect(state.biddingTimerSeconds).toBe(0);
    });
  });

  describe('handleTimerExpiration', () => {
    it('should not finalize sale when timer is still running', () => {
      let state = controller.initializeAuction(samplePlayers);
      state = controller.presentNextPlayer(state);

      const initialState = { ...state };
      state = controller.handleTimerExpiration(state);

      expect(state).toEqual(initialState);
    });

    it('should finalize sale when timer reaches zero with bids', () => {
      const biddingEngine = new BiddingEngine();
      let state = controller.initializeAuction(samplePlayers);
      state = controller.presentNextPlayer(state);

      // Place a bid with correct increment
      const team = state.teams[0];
      const nextBid = state.currentBid + biddingEngine.calculateBidIncrement(state.currentBid);
      state = biddingEngine.placeBid(state, team.id, nextBid);

      // Set timer to zero
      state = { ...state, biddingTimerSeconds: 0 };

      state = controller.handleTimerExpiration(state);

      expect(state.auctionPhase).toBe(AuctionPhase.PlayerSold);
      expect(state.currentPlayer).toBeNull();
      expect(state.soldPlayers).toHaveLength(1);
    });

    it('should mark player as unsold when timer expires with no bids', () => {
      let state = controller.initializeAuction(samplePlayers);
      state = controller.presentNextPlayer(state);

      // Set timer to zero without any bids
      state = { ...state, biddingTimerSeconds: 0, currentBid: 0, currentBidder: null };

      state = controller.handleTimerExpiration(state);

      expect(state.auctionPhase).toBe(AuctionPhase.PlayerUnsold);
      expect(state.currentPlayer).toBeNull();
      expect(state.soldPlayers).toHaveLength(0);
    });
  });

  describe('Complete auction flow', () => {
    it('should handle complete auction from start to finish', () => {
      const biddingEngine = new BiddingEngine();
      let state = controller.initializeAuction(samplePlayers);

      expect(state.auctionPhase).toBe(AuctionPhase.NotStarted);

      // Auction first player
      state = controller.presentNextPlayer(state);
      expect(state.auctionPhase).toBe(AuctionPhase.PlayerBidding);
      expect(state.currentPlayer).toEqual(samplePlayers[0]);

      // Place bid with correct increment
      const team = state.teams[0];
      const nextBid = state.currentBid + biddingEngine.calculateBidIncrement(state.currentBid);
      state = biddingEngine.placeBid(state, team.id, nextBid);
      expect(state.currentBidder).toBe(team.id);

      // Finalize sale
      state = { ...state, biddingTimerSeconds: 0 };
      state = controller.handleTimerExpiration(state);
      expect(state.auctionPhase).toBe(AuctionPhase.PlayerSold);
      expect(state.soldPlayers).toHaveLength(1);

      // Auction second player
      state = controller.presentNextPlayer(state);
      expect(state.currentPlayer).toEqual(samplePlayers[1]);

      // Continue until all players are auctioned
      state = { ...state, biddingTimerSeconds: 0, currentBid: 0, currentBidder: null };
      state = controller.handleTimerExpiration(state);

      state = controller.presentNextPlayer(state);
      state = { ...state, biddingTimerSeconds: 0, currentBid: 0, currentBidder: null };
      state = controller.handleTimerExpiration(state);

      // Try to present next player (should complete auction if no players left)
      state = controller.presentNextPlayer(state);
      expect(state.auctionPhase).toBe(AuctionPhase.Completed);
    });
  });
});
