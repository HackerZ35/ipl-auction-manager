/**
 * Tests for PersistenceService
 * Includes property-based tests and unit tests
 */

import * as fc from 'fast-check';
import { PersistenceService } from './PersistenceService';
import {
  AuctionState,
  LeagueSeason,
  Player,
  Team,
  AuctionPhase,
  PlayerRole,
  AIStrategyProfile,
  Match,
  TeamStanding,
  SoldPlayer,
} from '../models/types';

// Mock storage
const mockStorage = new Map<string, string>();

const mockSetItem = jest.fn(async (key: string, value: string) => {
  mockStorage.set(key, value);
});

const mockGetItem = jest.fn(async (key: string) => {
  return mockStorage.get(key) || null;
});

const mockMultiRemove = jest.fn(async (keys: string[]) => {
  keys.forEach(key => mockStorage.delete(key));
});

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    setItem: (...args: any[]) => mockSetItem(...args),
    getItem: (...args: any[]) => mockGetItem(...args),
    multiRemove: (...args: any[]) => mockMultiRemove(...args),
  },
}));

describe('PersistenceService', () => {
  let persistenceService: PersistenceService;

  beforeEach(() => {
    persistenceService = new PersistenceService();
    mockStorage.clear();
    jest.clearAllMocks();
  });

  // ============================================================================
  // Property-Based Tests
  // ============================================================================

  // ============================================================================
  // Generators for property-based testing
  // ============================================================================

  const playerGenerator = fc.record({
      id: fc.uuid(),
      name: fc.string({ minLength: 1, maxLength: 50 }),
      rating: fc.integer({ min: 70, max: 100 }),
      role: fc.constantFrom(...Object.values(PlayerRole)),
      nationality: fc.string({ minLength: 1, maxLength: 30 }),
      basePrice: fc.integer({ min: 20, max: 200 }),
      isOverseas: fc.boolean(),
      age: fc.integer({ min: 18, max: 40 }),
    }) as fc.Arbitrary<Player>;

    const teamGenerator = fc.record({
      id: fc.uuid(),
      name: fc.string({ minLength: 1, maxLength: 50 }),
      purse: fc.integer({ min: 0, max: 10000 }),
      squad: fc.array(playerGenerator, { maxLength: 25 }),
      rtmCardsRemaining: fc.integer({ min: 0, max: 3 }),
      isUserControlled: fc.boolean(),
      strategyProfile: fc.option(
        fc.constantFrom(...Object.values(AIStrategyProfile)),
        { nil: undefined }
      ),
    }) as fc.Arbitrary<Team>;

    const soldPlayerGenerator = fc.record({
      player: playerGenerator,
      team: fc.uuid(),
      finalPrice: fc.integer({ min: 20, max: 2000 }),
      wasRTM: fc.boolean(),
    }) as fc.Arbitrary<SoldPlayer>;

    const auctionStateGenerator = fc.record({
      teams: fc.array(teamGenerator, { minLength: 1, maxLength: 9 }),
      currentPlayer: fc.option(playerGenerator, { nil: null }),
      currentBid: fc.integer({ min: 0, max: 2000 }),
      currentBidder: fc.option(fc.uuid(), { nil: null }),
      biddingTimerSeconds: fc.integer({ min: 0, max: 10 }),
      playerPool: fc.array(playerGenerator, { maxLength: 100 }),
      soldPlayers: fc.array(soldPlayerGenerator, { maxLength: 100 }),
      auctionPhase: fc.constantFrom(...Object.values(AuctionPhase)),
    }) as fc.Arbitrary<AuctionState>;

    const matchGenerator = fc.record({
      id: fc.uuid(),
      homeTeam: fc.uuid(),
      awayTeam: fc.uuid(),
      winner: fc.option(fc.uuid(), { nil: null }),
      completed: fc.boolean(),
    }) as fc.Arbitrary<Match>;

    const standingGenerator = fc.record({
      teamId: fc.uuid(),
      wins: fc.integer({ min: 0, max: 14 }),
      losses: fc.integer({ min: 0, max: 14 }),
      points: fc.integer({ min: 0, max: 28 }),
    }) as fc.Arbitrary<TeamStanding>;

    const leagueStateGenerator = fc.record({
      teams: fc.array(teamGenerator, { minLength: 1, maxLength: 9 }),
      fixtures: fc.array(matchGenerator, { maxLength: 100 }),
      standings: fc.array(standingGenerator, { maxLength: 9 }),
    }) as fc.Arbitrary<LeagueSeason>;

  // ============================================================================
  // Property-Based Tests
  // ============================================================================

  describe('Property 17: State persistence round-trip', () => {
    /**
     * Feature: ipl-auction-manager, Property 17: State persistence round-trip
     * Validates: Requirements 12.1, 12.2, 12.3, 12.4
     * 
     * For any auction state or league season state, saving the state and then 
     * immediately loading it should produce an equivalent state with all critical 
     * fields preserved (teams, purses, squads, current player, timer, RTM cards, 
     * match results).
     */

    test('auction state round-trip preserves all critical fields', async () => {
      await fc.assert(
        fc.asyncProperty(auctionStateGenerator, async (originalState) => {
          // Save the state
          await persistenceService.saveAuctionState(originalState);

          // Load the state
          const loadedState = await persistenceService.loadAuctionState();

          // Verify loaded state is not null
          expect(loadedState).not.toBeNull();

          if (loadedState) {
            // Verify all critical fields are preserved
            expect(loadedState.teams).toEqual(originalState.teams);
            expect(loadedState.currentPlayer).toEqual(originalState.currentPlayer);
            expect(loadedState.currentBid).toBe(originalState.currentBid);
            expect(loadedState.currentBidder).toBe(originalState.currentBidder);
            expect(loadedState.biddingTimerSeconds).toBe(originalState.biddingTimerSeconds);
            expect(loadedState.playerPool).toEqual(originalState.playerPool);
            expect(loadedState.soldPlayers).toEqual(originalState.soldPlayers);
            expect(loadedState.auctionPhase).toBe(originalState.auctionPhase);

            // Verify team purses are preserved
            originalState.teams.forEach((originalTeam, index) => {
              expect(loadedState.teams[index].purse).toBe(originalTeam.purse);
              expect(loadedState.teams[index].rtmCardsRemaining).toBe(
                originalTeam.rtmCardsRemaining
              );
              expect(loadedState.teams[index].squad).toEqual(originalTeam.squad);
            });
          }
        }),
        { numRuns: 100 }
      );
    });

    test('league state round-trip preserves all critical fields', async () => {
      await fc.assert(
        fc.asyncProperty(leagueStateGenerator, async (originalState) => {
          // Save the state
          await persistenceService.saveLeagueState(originalState);

          // Load the state
          const loadedState = await persistenceService.loadLeagueState();

          // Verify loaded state is not null
          expect(loadedState).not.toBeNull();

          if (loadedState) {
            // Verify all critical fields are preserved
            expect(loadedState.teams).toEqual(originalState.teams);
            expect(loadedState.fixtures).toEqual(originalState.fixtures);
            expect(loadedState.standings).toEqual(originalState.standings);

            // Verify match results are preserved
            originalState.fixtures.forEach((originalMatch, index) => {
              expect(loadedState.fixtures[index].winner).toBe(originalMatch.winner);
              expect(loadedState.fixtures[index].completed).toBe(originalMatch.completed);
            });

            // Verify standings are preserved
            originalState.standings.forEach((originalStanding, index) => {
              expect(loadedState.standings[index].wins).toBe(originalStanding.wins);
              expect(loadedState.standings[index].losses).toBe(originalStanding.losses);
              expect(loadedState.standings[index].points).toBe(originalStanding.points);
            });
          }
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 18: Loaded state validation', () => {
    /**
     * Feature: ipl-auction-manager, Property 18: Loaded state validation
     * Validates: Requirements 12.5
     * 
     * For any state loaded from persistence, validation should be performed 
     * before allowing gameplay to resume, and corrupted or invalid states 
     * should be rejected.
     */

    // Generator for corrupted auction states
    const corruptedAuctionStateGenerator = fc.oneof(
      // Missing teams array
      fc.record({
        currentPlayer: fc.option(playerGenerator, { nil: null }),
        currentBid: fc.integer({ min: 0, max: 2000 }),
        currentBidder: fc.option(fc.uuid(), { nil: null }),
        biddingTimerSeconds: fc.integer({ min: 0, max: 10 }),
        playerPool: fc.array(playerGenerator, { maxLength: 100 }),
        soldPlayers: fc.array(soldPlayerGenerator, { maxLength: 100 }),
        auctionPhase: fc.constantFrom(...Object.values(AuctionPhase)),
      }),
      // Teams is not an array
      fc.record({
        teams: fc.string(),
        currentPlayer: fc.option(playerGenerator, { nil: null }),
        currentBid: fc.integer({ min: 0, max: 2000 }),
        currentBidder: fc.option(fc.uuid(), { nil: null }),
        biddingTimerSeconds: fc.integer({ min: 0, max: 10 }),
        playerPool: fc.array(playerGenerator, { maxLength: 100 }),
        soldPlayers: fc.array(soldPlayerGenerator, { maxLength: 100 }),
        auctionPhase: fc.constantFrom(...Object.values(AuctionPhase)),
      }),
      // Invalid team structure (missing required fields)
      fc.record({
        teams: fc.array(
          fc.record({
            id: fc.uuid(),
            // Missing other required fields
          }),
          { minLength: 1, maxLength: 3 }
        ),
        currentPlayer: fc.option(playerGenerator, { nil: null }),
        currentBid: fc.integer({ min: 0, max: 2000 }),
        currentBidder: fc.option(fc.uuid(), { nil: null }),
        biddingTimerSeconds: fc.integer({ min: 0, max: 10 }),
        playerPool: fc.array(playerGenerator, { maxLength: 100 }),
        soldPlayers: fc.array(soldPlayerGenerator, { maxLength: 100 }),
        auctionPhase: fc.constantFrom(...Object.values(AuctionPhase)),
      })
    );

    test('corrupted auction states should be rejected', async () => {
      await fc.assert(
        fc.asyncProperty(corruptedAuctionStateGenerator, async (corruptedState) => {
          // Save the corrupted state directly to storage
          const serializable = {
            ...corruptedState,
            version: '1.0.0',
            savedAt: new Date().toISOString(),
          };
          mockStorage.set(
            '@ipl_auction_manager:auction_state',
            JSON.stringify(serializable)
          );

          // Attempt to load should throw error (validation failed or corrupted data)
          await expect(persistenceService.loadAuctionState()).rejects.toThrow();
        }),
        { numRuns: 100 }
      );
    });

    test('corrupted league states should be rejected', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.oneof(
            // Missing teams array
            fc.record({
              fixtures: fc.array(matchGenerator, { maxLength: 100 }),
              standings: fc.array(standingGenerator, { maxLength: 9 }),
            }),
            // Teams is not an array
            fc.record({
              teams: fc.string(),
              fixtures: fc.array(matchGenerator, { maxLength: 100 }),
              standings: fc.array(standingGenerator, { maxLength: 9 }),
            }),
            // Invalid fixture structure
            fc.record({
              teams: fc.array(teamGenerator, { minLength: 1, maxLength: 9 }),
              fixtures: fc.array(
                fc.record({
                  id: fc.uuid(),
                  // Missing other required fields
                }),
                { minLength: 1, maxLength: 3 }
              ),
              standings: fc.array(standingGenerator, { maxLength: 9 }),
            })
          ),
          async (corruptedState) => {
            // Save the corrupted state directly to storage
            const serializable = {
              ...corruptedState,
              version: '1.0.0',
              savedAt: new Date().toISOString(),
            };
            mockStorage.set(
              '@ipl_auction_manager:league_state',
              JSON.stringify(serializable)
            );

            // Attempt to load should throw error (validation failed or corrupted data)
            await expect(persistenceService.loadLeagueState()).rejects.toThrow();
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
    describe('saveAuctionState and loadAuctionState', () => {
      test('should save and load auction state correctly', async () => {
        const auctionState: AuctionState = {
          teams: [
            {
              id: 'team1',
              name: 'Team 1',
              purse: 5000,
              squad: [],
              rtmCardsRemaining: 2,
              isUserControlled: true,
            },
          ],
          currentPlayer: null,
          currentBid: 0,
          currentBidder: null,
          biddingTimerSeconds: 10,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: AuctionPhase.NotStarted,
        };

        await persistenceService.saveAuctionState(auctionState);
        const loaded = await persistenceService.loadAuctionState();

        expect(loaded).toEqual(auctionState);
      });

      test('should return null when no auction state is saved', async () => {
        const loaded = await persistenceService.loadAuctionState();
        expect(loaded).toBeNull();
      });

      test('should throw error when loading corrupted auction state', async () => {
        // Manually set corrupted data
        mockStorage.set('@ipl_auction_manager:auction_state', 'invalid json');

        await expect(persistenceService.loadAuctionState()).rejects.toThrow(
          'Corrupted auction state data'
        );
      });
    });

    describe('saveLeagueState and loadLeagueState', () => {
      test('should save and load league state correctly', async () => {
        const leagueState: LeagueSeason = {
          teams: [
            {
              id: 'team1',
              name: 'Team 1',
              purse: 5000,
              squad: [],
              rtmCardsRemaining: 2,
              isUserControlled: true,
            },
          ],
          fixtures: [],
          standings: [
            {
              teamId: 'team1',
              wins: 5,
              losses: 3,
              points: 10,
            },
          ],
        };

        await persistenceService.saveLeagueState(leagueState);
        const loaded = await persistenceService.loadLeagueState();

        expect(loaded).toEqual(leagueState);
      });

      test('should return null when no league state is saved', async () => {
        const loaded = await persistenceService.loadLeagueState();
        expect(loaded).toBeNull();
      });
    });

    describe('clearAllState', () => {
      test('should clear all saved state', async () => {
        const auctionState: AuctionState = {
          teams: [],
          currentPlayer: null,
          currentBid: 0,
          currentBidder: null,
          biddingTimerSeconds: 10,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: AuctionPhase.NotStarted,
        };

        const leagueState: LeagueSeason = {
          teams: [],
          fixtures: [],
          standings: [],
        };

        await persistenceService.saveAuctionState(auctionState);
        await persistenceService.saveLeagueState(leagueState);

        await persistenceService.clearAllState();

        const loadedAuction = await persistenceService.loadAuctionState();
        const loadedLeague = await persistenceService.loadLeagueState();

        expect(loadedAuction).toBeNull();
        expect(loadedLeague).toBeNull();
      });
    });
  });
});

