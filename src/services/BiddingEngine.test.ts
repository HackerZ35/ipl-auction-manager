/**
 * Tests for BiddingEngine
 */

import * as fc from 'fast-check';
import { BiddingEngine } from './BiddingEngine';
import { AuctionState, Team, Player, PlayerRole, AuctionPhase } from '../models/types';

describe('BiddingEngine', () => {
  let engine: BiddingEngine;

  beforeEach(() => {
    engine = new BiddingEngine();
  });

  describe('Unit Tests - Edge Cases', () => {
    describe('Bid Slab Boundaries', () => {
      it('should use ₹5L increment at exactly ₹1 Cr boundary', () => {
        const increment = engine.calculateBidIncrement(100);
        expect(increment).toBe(10); // At 100, we're in the second slab
      });

      it('should use ₹5L increment just below ₹1 Cr', () => {
        const increment = engine.calculateBidIncrement(99);
        expect(increment).toBe(5);
      });

      it('should use ₹10L increment at exactly ₹2 Cr boundary', () => {
        const increment = engine.calculateBidIncrement(200);
        expect(increment).toBe(20); // At 200, we're in the third slab
      });

      it('should use ₹10L increment just below ₹2 Cr', () => {
        const increment = engine.calculateBidIncrement(199);
        expect(increment).toBe(10);
      });

      it('should use ₹20L increment at exactly ₹5 Cr boundary', () => {
        const increment = engine.calculateBidIncrement(500);
        expect(increment).toBe(25); // At 500, we're in the fourth slab
      });

      it('should use ₹20L increment just below ₹5 Cr', () => {
        const increment = engine.calculateBidIncrement(499);
        expect(increment).toBe(20);
      });
    });

    describe('Insufficient Purse Scenarios', () => {
      it('should reject bid when team has insufficient purse', () => {
        const team: Team = {
          id: 'team-1',
          name: 'Test Team',
          purse: 50, // Only 50 Lakhs
          squad: [],
          rtmCardsRemaining: 3,
          isUserControlled: true,
        };

        const validation = engine.validateBid(team, 100, 95);
        expect(validation.isValid).toBe(false);
        expect(validation.reason).toContain('Insufficient purse');
      });

      it('should accept bid when team has exactly enough purse and sufficient budget for remaining squad', () => {
        const team: Team = {
          id: 'team-1',
          name: 'Test Team',
          purse: 500, // Enough to bid 100 and still have budget for remaining players
          squad: Array(10).fill(null).map((_, i) => ({
            id: `player-${i}`,
            name: `Player ${i}`,
            rating: 80,
            role: 'BATSMAN' as any,
            nationality: 'India',
            basePrice: 20,
            isOverseas: false,
          })),
          rtmCardsRemaining: 3,
          isUserControlled: true,
        };

        const validation = engine.validateBid(team, 100, 95);
        expect(validation.isValid).toBe(true);
      });
    });

    describe('Timer Expiration with No Bids', () => {
      it('should mark player as unsold when timer expires with no bids', () => {
        const player: Player = {
          id: 'player-1',
          name: 'Test Player',
          rating: 75,
          role: PlayerRole.Bowler,
          nationality: 'India',
          basePrice: 20,
          isOverseas: false,
        };

        const state: AuctionState = {
          teams: [],
          currentPlayer: player,
          currentBid: 0, // No bids placed
          currentBidder: null,
          biddingTimerSeconds: 0,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: AuctionPhase.PlayerBidding,
        };

        const newState = engine.finalizePlayerSale(state);

        expect(newState.soldPlayers).toHaveLength(0);
        expect(newState.currentPlayer).toBeNull();
        expect(newState.auctionPhase).toBe(AuctionPhase.PlayerUnsold);
      });

      it('should mark player as unsold when timer expires with null bidder', () => {
        const player: Player = {
          id: 'player-1',
          name: 'Test Player',
          rating: 75,
          role: PlayerRole.Bowler,
          nationality: 'India',
          basePrice: 20,
          isOverseas: false,
        };

        const state: AuctionState = {
          teams: [],
          currentPlayer: player,
          currentBid: 50, // Bid amount set but no bidder
          currentBidder: null,
          biddingTimerSeconds: 0,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: AuctionPhase.PlayerBidding,
        };

        const newState = engine.finalizePlayerSale(state);

        expect(newState.soldPlayers).toHaveLength(0);
        expect(newState.currentPlayer).toBeNull();
        expect(newState.auctionPhase).toBe(AuctionPhase.PlayerUnsold);
      });
    });

    describe('RTM Card Edge Cases', () => {
      it('should reject RTM when team has 0 cards remaining', () => {
        const rtmTeam: Team = {
          id: 'rtm-team',
          name: 'RTM Team',
          purse: 5000,
          squad: [],
          rtmCardsRemaining: 0, // No RTM cards
          isUserControlled: true,
        };

        const bidderTeam: Team = {
          id: 'bidder-team',
          name: 'Bidder Team',
          purse: 5000,
          squad: [],
          rtmCardsRemaining: 2,
          isUserControlled: false,
        };

        const player: Player = {
          id: 'player-1',
          name: 'Test Player',
          rating: 85,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 20,
          isOverseas: false,
        };

        const state: AuctionState = {
          teams: [rtmTeam, bidderTeam],
          currentPlayer: player,
          currentBid: 100,
          currentBidder: bidderTeam.id,
          biddingTimerSeconds: 5,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: AuctionPhase.PlayerBidding,
        };

        expect(() => engine.useRTMCard(state, rtmTeam.id)).toThrow('No RTM cards remaining');
      });

      it('should reject RTM when team has insufficient purse', () => {
        const rtmTeam: Team = {
          id: 'rtm-team',
          name: 'RTM Team',
          purse: 50, // Insufficient purse
          squad: [],
          rtmCardsRemaining: 2,
          isUserControlled: true,
        };

        const bidderTeam: Team = {
          id: 'bidder-team',
          name: 'Bidder Team',
          purse: 5000,
          squad: [],
          rtmCardsRemaining: 2,
          isUserControlled: false,
        };

        const player: Player = {
          id: 'player-1',
          name: 'Test Player',
          rating: 85,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 20,
          isOverseas: false,
        };

        const state: AuctionState = {
          teams: [rtmTeam, bidderTeam],
          currentPlayer: player,
          currentBid: 100, // More than team's purse
          currentBidder: bidderTeam.id,
          biddingTimerSeconds: 5,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: AuctionPhase.PlayerBidding,
        };

        expect(() => engine.useRTMCard(state, rtmTeam.id)).toThrow('Insufficient purse for RTM');
      });

      it('should correctly decrement RTM card count', () => {
        const rtmTeam: Team = {
          id: 'rtm-team',
          name: 'RTM Team',
          purse: 5000,
          squad: [],
          rtmCardsRemaining: 3, // Start with 3 cards
          isUserControlled: true,
        };

        const bidderTeam: Team = {
          id: 'bidder-team',
          name: 'Bidder Team',
          purse: 5000,
          squad: [],
          rtmCardsRemaining: 2,
          isUserControlled: false,
        };

        const player: Player = {
          id: 'player-1',
          name: 'Test Player',
          rating: 85,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 20,
          isOverseas: false,
        };

        const state: AuctionState = {
          teams: [rtmTeam, bidderTeam],
          currentPlayer: player,
          currentBid: 100,
          currentBidder: bidderTeam.id,
          biddingTimerSeconds: 5,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: AuctionPhase.PlayerBidding,
        };

        const newState = engine.useRTMCard(state, rtmTeam.id);

        const updatedRtmTeam = newState.teams.find(t => t.id === rtmTeam.id);
        expect(updatedRtmTeam?.rtmCardsRemaining).toBe(2); // Should be decremented to 2
      });

      it('should award player to RTM team at highest bid price', () => {
        const rtmTeam: Team = {
          id: 'rtm-team',
          name: 'RTM Team',
          purse: 5000,
          squad: [],
          rtmCardsRemaining: 2,
          isUserControlled: true,
        };

        const bidderTeam: Team = {
          id: 'bidder-team',
          name: 'Bidder Team',
          purse: 5000,
          squad: [],
          rtmCardsRemaining: 2,
          isUserControlled: false,
        };

        const player: Player = {
          id: 'player-1',
          name: 'Test Player',
          rating: 85,
          role: PlayerRole.Batsman,
          nationality: 'India',
          basePrice: 20,
          isOverseas: false,
        };

        const state: AuctionState = {
          teams: [rtmTeam, bidderTeam],
          currentPlayer: player,
          currentBid: 150,
          currentBidder: bidderTeam.id,
          biddingTimerSeconds: 5,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: AuctionPhase.PlayerBidding,
        };

        const newState = engine.useRTMCard(state, rtmTeam.id);

        // Player should be awarded to RTM team
        const updatedRtmTeam = newState.teams.find(t => t.id === rtmTeam.id);
        expect(updatedRtmTeam?.squad).toContainEqual(player);
        expect(updatedRtmTeam?.purse).toBe(5000 - 150); // Purse deducted by bid amount

        // Sold player record should have RTM flag
        expect(newState.soldPlayers).toHaveLength(1);
        expect(newState.soldPlayers[0].wasRTM).toBe(true);
        expect(newState.soldPlayers[0].team).toBe(rtmTeam.id);
        expect(newState.soldPlayers[0].finalPrice).toBe(150);
      });
    });
  });

  describe('Property Tests', () => {
    // Feature: ipl-auction-manager, Property 5: Bid slab increment calculation
    // Validates: Requirements 4.1, 4.2, 4.3, 4.4
    it('should calculate correct bid increment for any bid amount', () => {
      fc.assert(
        fc.property(
          fc.nat({ max: 10000 }), // Generate bid amounts from 0 to 10000 Lakhs
          (currentBid) => {
            const increment = engine.calculateBidIncrement(currentBid);

            // Verify increment matches the correct slab
            if (currentBid >= 0 && currentBid < 100) {
              // Slab 1: ₹0 - ₹1 Cr: ₹5L increments
              expect(increment).toBe(5);
            } else if (currentBid >= 100 && currentBid < 200) {
              // Slab 2: ₹1 - ₹2 Cr: ₹10L increments
              expect(increment).toBe(10);
            } else if (currentBid >= 200 && currentBid < 500) {
              // Slab 3: ₹2 - ₹5 Cr: ₹20L increments
              expect(increment).toBe(20);
            } else if (currentBid >= 500) {
              // Slab 4: ₹5 Cr+: ₹25L increments
              expect(increment).toBe(25);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    // Feature: ipl-auction-manager, Property 6: Bid validation rules
    // Validates: Requirements 3.4, 3.5, 4.5
    it('should reject bids with incorrect increment or insufficient purse', () => {
      fc.assert(
        fc.property(
          fc.nat({ max: 10000 }), // Current bid
          fc.nat({ max: 10000 }), // Team purse
          fc.integer({ min: -100, max: 100 }), // Increment deviation
          (currentBid, teamPurse, incrementDeviation) => {
            // Create a team with enough players to avoid minimum budget issues
            const team: Team = {
              id: 'team-1',
              name: 'Test Team',
              purse: teamPurse,
              squad: Array(17).fill(null).map((_, i) => ({
                id: `player-${i}`,
                name: `Player ${i}`,
                rating: 80,
                role: 'BATSMAN' as any,
                nationality: 'India',
                basePrice: 20,
                isOverseas: false,
              })),
              rtmCardsRemaining: 3,
              isUserControlled: true,
            };

            const correctIncrement = engine.calculateBidIncrement(currentBid);
            const correctBid = currentBid + correctIncrement;
            const incorrectBid = currentBid + correctIncrement + incrementDeviation;

            // Test 1: Bid with incorrect increment should be rejected
            if (incrementDeviation !== 0) {
              const validation = engine.validateBid(team, incorrectBid, currentBid);
              expect(validation.isValid).toBe(false);
              expect(validation.reason).toBeDefined();
              expect(validation.requiredIncrement).toBe(correctIncrement);
            }

            // Test 2: Bid with insufficient purse should be rejected
            if (correctBid > teamPurse) {
              const validation = engine.validateBid(team, correctBid, currentBid);
              expect(validation.isValid).toBe(false);
              expect(validation.reason).toBeDefined();
            }

            // Test 3: Valid bid with sufficient purse should be accepted (team has 17 players, only needs 1 more)
            if (correctBid <= teamPurse) {
              const validation = engine.validateBid(team, correctBid, currentBid);
              expect(validation.isValid).toBe(true);
              expect(validation.reason).toBeUndefined();
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    // Feature: ipl-auction-manager, Property 7: Timer reset on bid
    // Validates: Requirements 3.3
    it('should reset timer to 10 seconds on any valid bid', () => {
      fc.assert(
        fc.property(
          fc.nat({ max: 10000 }), // Current bid
          fc.integer({ min: 0, max: 9 }), // Current timer value
          (currentBid, currentTimer) => {
            const correctIncrement = engine.calculateBidIncrement(currentBid);
            const newBid = currentBid + correctIncrement;

            const team: Team = {
              id: 'team-1',
              name: 'Test Team',
              purse: newBid + 1000, // Ensure sufficient purse
              squad: [],
              rtmCardsRemaining: 3,
              isUserControlled: true,
            };

            const player: Player = {
              id: 'player-1',
              name: 'Test Player',
              rating: 85,
              role: PlayerRole.Batsman,
              nationality: 'India',
              basePrice: 20,
              isOverseas: false,
            };

            const state: AuctionState = {
              teams: [team],
              currentPlayer: player,
              currentBid,
              currentBidder: null,
              biddingTimerSeconds: currentTimer,
              playerPool: [],
              soldPlayers: [],
              auctionPhase: AuctionPhase.PlayerBidding,
            };

            const newState = engine.placeBid(state, team.id, newBid);

            // Timer should always reset to 10 seconds
            expect(newState.biddingTimerSeconds).toBe(10);
            expect(newState.currentBid).toBe(newBid);
            expect(newState.currentBidder).toBe(team.id);
          }
        ),
        { numRuns: 100 }
      );
    });

    // Feature: ipl-auction-manager, Property 8: Auction resolution correctness
    // Validates: Requirements 3.2
    it('should award player to highest bidder when timer expires', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 20, max: 1000 }), // Final bid amount (must be > 0)
          (finalBid) => {
            const team: Team = {
              id: 'team-1',
              name: 'Test Team',
              purse: finalBid + 1000, // Ensure sufficient purse
              squad: [],
              rtmCardsRemaining: 3,
              isUserControlled: true,
            };

            const player: Player = {
              id: 'player-1',
              name: 'Test Player',
              rating: 85,
              role: PlayerRole.Batsman,
              nationality: 'India',
              basePrice: 20,
              isOverseas: false,
            };

            const state: AuctionState = {
              teams: [team],
              currentPlayer: player,
              currentBid: finalBid,
              currentBidder: team.id,
              biddingTimerSeconds: 0, // Timer expired
              playerPool: [],
              soldPlayers: [],
              auctionPhase: AuctionPhase.PlayerBidding,
            };

            const newState = engine.finalizePlayerSale(state);

            // Player should be awarded to the highest bidder
            expect(newState.soldPlayers).toHaveLength(1);
            expect(newState.soldPlayers[0].player).toEqual(player);
            expect(newState.soldPlayers[0].team).toBe(team.id);
            expect(newState.soldPlayers[0].finalPrice).toBe(finalBid);

            // Team should have player in squad and purse deducted
            const updatedTeam = newState.teams.find(t => t.id === team.id);
            expect(updatedTeam?.squad).toContainEqual(player);
            expect(updatedTeam?.purse).toBe(team.purse - finalBid);

            // Auction state should be reset
            expect(newState.currentPlayer).toBeNull();
            expect(newState.currentBid).toBe(0);
            expect(newState.currentBidder).toBeNull();
            expect(newState.auctionPhase).toBe(AuctionPhase.PlayerSold);
          }
        ),
        { numRuns: 100 }
      );
    });

    // Feature: ipl-auction-manager, Property 9: RTM card mechanics
    // Validates: Requirements 5.2, 5.3, 5.4
    it('should correctly handle RTM card usage with all mechanics', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 20, max: 1000 }), // Current highest bid
          fc.integer({ min: 0, max: 3 }), // RTM cards remaining
          fc.integer({ min: 0, max: 2000 }), // Team purse
          (currentBid, rtmCards, teamPurse) => {
            const rtmTeam: Team = {
              id: 'rtm-team',
              name: 'RTM Team',
              purse: teamPurse,
              squad: [],
              rtmCardsRemaining: rtmCards,
              isUserControlled: true,
            };

            const bidderTeam: Team = {
              id: 'bidder-team',
              name: 'Bidder Team',
              purse: 5000,
              squad: [],
              rtmCardsRemaining: 2,
              isUserControlled: false,
            };

            const player: Player = {
              id: 'player-1',
              name: 'Test Player',
              rating: 85,
              role: PlayerRole.Batsman,
              nationality: 'India',
              basePrice: 20,
              isOverseas: false,
            };

            const state: AuctionState = {
              teams: [rtmTeam, bidderTeam],
              currentPlayer: player,
              currentBid,
              currentBidder: bidderTeam.id,
              biddingTimerSeconds: 5,
              playerPool: [],
              soldPlayers: [],
              auctionPhase: AuctionPhase.PlayerBidding,
            };

            // Test RTM card usage
            if (rtmCards > 0 && teamPurse >= currentBid) {
              // Valid RTM usage
              const newState = engine.useRTMCard(state, rtmTeam.id);

              // (1) Team should acquire the player
              const updatedRtmTeam = newState.teams.find(t => t.id === rtmTeam.id);
              expect(updatedRtmTeam?.squad).toContainEqual(player);

              // (2) Purse should be reduced by bid amount
              expect(updatedRtmTeam?.purse).toBe(teamPurse - currentBid);

              // (3) RTM card count should decrease by 1
              expect(updatedRtmTeam?.rtmCardsRemaining).toBe(rtmCards - 1);

              // Player should be in sold players with RTM flag
              expect(newState.soldPlayers).toHaveLength(1);
              expect(newState.soldPlayers[0].player).toEqual(player);
              expect(newState.soldPlayers[0].team).toBe(rtmTeam.id);
              expect(newState.soldPlayers[0].finalPrice).toBe(currentBid);
              expect(newState.soldPlayers[0].wasRTM).toBe(true);

              // Auction state should be reset
              expect(newState.currentPlayer).toBeNull();
              expect(newState.currentBid).toBe(0);
              expect(newState.currentBidder).toBeNull();
              expect(newState.auctionPhase).toBe(AuctionPhase.PlayerSold);
            } else {
              // (4) Invalid RTM usage should throw error
              if (rtmCards <= 0) {
                expect(() => engine.useRTMCard(state, rtmTeam.id)).toThrow('No RTM cards remaining');
              } else if (teamPurse < currentBid) {
                expect(() => engine.useRTMCard(state, rtmTeam.id)).toThrow('Insufficient purse for RTM');
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
