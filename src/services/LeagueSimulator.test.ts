import * as fc from 'fast-check';
import { LeagueSimulator } from './LeagueSimulator';
import { Team, AIStrategyProfile } from '../models';

describe('LeagueSimulator', () => {
  let simulator: LeagueSimulator;

  beforeEach(() => {
    simulator = new LeagueSimulator();
  });

  // ============================================================================
  // Property-Based Tests
  // ============================================================================

  describe('Property 14: League fixture generation', () => {
    // Feature: ipl-auction-manager, Property 14: League fixture generation
    // Validates: Requirements 8.2
    it('should generate exactly 14 matches for each team in a 9-team league', () => {
      // Generator for 9 teams
      const nineTeamsGenerator = fc.array(
        fc.record({
          id: fc.uuid(),
          name: fc.string({ minLength: 1 }),
          purse: fc.integer({ min: 0, max: 10000 }),
          squad: fc.array(
            fc.record({
              id: fc.uuid(),
              name: fc.string({ minLength: 1 }),
              rating: fc.integer({ min: 70, max: 100 }),
              role: fc.constantFrom('BATSMAN', 'BOWLER', 'ALL_ROUNDER', 'WICKET_KEEPER'),
              nationality: fc.string({ minLength: 1 }),
              basePrice: fc.integer({ min: 20, max: 200 }),
              isOverseas: fc.boolean(),
              age: fc.integer({ min: 18, max: 40 }),
            }),
            { minLength: 18, maxLength: 25 }
          ),
          rtmCardsRemaining: fc.integer({ min: 0, max: 3 }),
          isUserControlled: fc.boolean(),
          strategyProfile: fc.option(
            fc.constantFrom(...Object.values(AIStrategyProfile))
          ),
        }),
        { minLength: 9, maxLength: 9 }
      );

      fc.assert(
        fc.property(nineTeamsGenerator, (teams) => {
          const fixtures = simulator.generateFixtures(teams as Team[]);

          // Count matches per team
          const matchesPerTeam = new Map<string, number>();
          teams.forEach(team => matchesPerTeam.set(team.id, 0));

          fixtures.forEach(match => {
            matchesPerTeam.set(
              match.homeTeam,
              (matchesPerTeam.get(match.homeTeam) || 0) + 1
            );
            matchesPerTeam.set(
              match.awayTeam,
              (matchesPerTeam.get(match.awayTeam) || 0) + 1
            );
          });

          // Verify each team has exactly 14 matches
          const allTeamsHave14Matches = Array.from(matchesPerTeam.values()).every(
            count => count === 14
          );

          return allTeamsHave14Matches;
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 15: Match outcome determinism', () => {
    // Feature: ipl-auction-manager, Property 15: Match outcome determinism
    // Validates: Requirements 8.3
    it('should have stronger teams win more often than weaker teams', () => {
      // Generator for two teams with different strengths
      const teamPairGenerator = fc.tuple(
        // Strong team (high ratings)
        fc.record({
          id: fc.constant('strong-team'),
          name: fc.constant('Strong Team'),
          purse: fc.constant(5000),
          squad: fc.array(
            fc.record({
              id: fc.uuid(),
              name: fc.string({ minLength: 1 }),
              rating: fc.integer({ min: 90, max: 100 }), // High ratings
              role: fc.constantFrom('BATSMAN', 'BOWLER', 'ALL_ROUNDER', 'WICKET_KEEPER'),
              nationality: fc.string({ minLength: 1 }),
              basePrice: fc.integer({ min: 20, max: 200 }),
              isOverseas: fc.boolean(),
              age: fc.integer({ min: 18, max: 40 }),
            }),
            { minLength: 18, maxLength: 18 }
          ),
          rtmCardsRemaining: fc.constant(0),
          isUserControlled: fc.constant(false),
          strategyProfile: fc.constant(AIStrategyProfile.Balanced),
        }),
        // Weak team (low ratings)
        fc.record({
          id: fc.constant('weak-team'),
          name: fc.constant('Weak Team'),
          purse: fc.constant(5000),
          squad: fc.array(
            fc.record({
              id: fc.uuid(),
              name: fc.string({ minLength: 1 }),
              rating: fc.integer({ min: 70, max: 75 }), // Low ratings
              role: fc.constantFrom('BATSMAN', 'BOWLER', 'ALL_ROUNDER', 'WICKET_KEEPER'),
              nationality: fc.string({ minLength: 1 }),
              basePrice: fc.integer({ min: 20, max: 200 }),
              isOverseas: fc.boolean(),
              age: fc.integer({ min: 18, max: 40 }),
            }),
            { minLength: 18, maxLength: 18 }
          ),
          rtmCardsRemaining: fc.constant(0),
          isUserControlled: fc.constant(false),
          strategyProfile: fc.constant(AIStrategyProfile.Balanced),
        })
      );

      fc.assert(
        fc.property(teamPairGenerator, ([strongTeam, weakTeam]) => {
          // Simulate 100 matches between the two teams
          let strongTeamWins = 0;
          const numSimulations = 100;

          for (let i = 0; i < numSimulations; i++) {
            const match = simulator.simulateMatch(strongTeam as Team, weakTeam as Team);
            if (match.winner === strongTeam.id) {
              strongTeamWins++;
            }
          }

          // Strong team should win more than 60% of matches (probabilistic correctness)
          // With rating difference of ~20 points, we expect strong team to dominate
          return strongTeamWins > 60;
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 16: Standings calculation correctness', () => {
    // Feature: ipl-auction-manager, Property 16: Standings calculation correctness
    // Validates: Requirements 8.4
    it('should rank teams by wins and calculate correct win counts from matches', () => {
      // Generator for random completed matches with valid winners
      const matchesGenerator = fc
        .array(
          fc
            .tuple(
              fc.constantFrom('team1', 'team2', 'team3', 'team4'),
              fc.constantFrom('team1', 'team2', 'team3', 'team4')
            )
            .filter(([home, away]) => home !== away)
            .chain(([homeTeam, awayTeam]) =>
              fc.record({
                id: fc.uuid(),
                homeTeam: fc.constant(homeTeam),
                awayTeam: fc.constant(awayTeam),
                winner: fc.constantFrom(homeTeam, awayTeam), // Winner must be one of the teams
                completed: fc.constant(true),
              })
            ),
          { minLength: 5, maxLength: 20 }
        );

      fc.assert(
        fc.property(matchesGenerator, (matches) => {
          const standings = simulator.generateStandings(matches);

          // Manually calculate expected wins for each team
          const expectedWins = new Map<string, number>();
          matches.forEach(match => {
            if (match.completed && match.winner) {
              expectedWins.set(match.winner, (expectedWins.get(match.winner) || 0) + 1);
            }
          });

          // Verify each team's win count matches expected
          const winCountsCorrect = standings.every(standing => {
            const expectedWinCount = expectedWins.get(standing.teamId) || 0;
            return standing.wins === expectedWinCount;
          });

          // Verify standings are sorted by wins (descending)
          const sortedCorrectly = standings.every((standing, index) => {
            if (index === 0) return true;
            return standing.wins <= standings[index - 1].wins;
          });

          // Verify points calculation (2 points per win)
          const pointsCorrect = standings.every(
            standing => standing.points === standing.wins * 2
          );

          return winCountsCorrect && sortedCorrectly && pointsCorrect;
        }),
        { numRuns: 100 }
      );
    });
  });

  // ============================================================================
  // Unit Tests
  // ============================================================================

  describe('generateFixtures', () => {
    it('should throw error if not exactly 9 teams', () => {
      const teams: Team[] = [];
      expect(() => simulator.generateFixtures(teams)).toThrow(
        'League requires exactly 9 teams'
      );
    });

    it('should generate fixtures where each team plays 14 matches', () => {
      const teams: Team[] = Array.from({ length: 9 }, (_, i) => ({
        id: `team${i + 1}`,
        name: `Team ${i + 1}`,
        purse: 10000,
        squad: [],
        rtmCardsRemaining: 3,
        isUserControlled: i === 0,
        strategyProfile: i > 0 ? AIStrategyProfile.Balanced : undefined,
      }));

      const fixtures = simulator.generateFixtures(teams);

      // Count matches per team
      const matchesPerTeam = new Map<string, number>();
      teams.forEach(team => matchesPerTeam.set(team.id, 0));

      fixtures.forEach(match => {
        matchesPerTeam.set(
          match.homeTeam,
          (matchesPerTeam.get(match.homeTeam) || 0) + 1
        );
        matchesPerTeam.set(
          match.awayTeam,
          (matchesPerTeam.get(match.awayTeam) || 0) + 1
        );
      });

      // Each team should have exactly 14 matches
      matchesPerTeam.forEach((count, teamId) => {
        expect(count).toBe(14);
      });
    });
  });

  describe('calculateTeamStrength', () => {
    it('should return 0 for empty squad', () => {
      const team: Team = {
        id: 'team1',
        name: 'Team 1',
        purse: 10000,
        squad: [],
        rtmCardsRemaining: 3,
        isUserControlled: true,
      };

      expect(simulator.calculateTeamStrength(team)).toBe(0);
    });

    it('should calculate strength based on average rating', () => {
      const team: Team = {
        id: 'team1',
        name: 'Team 1',
        purse: 5000,
        squad: [
          {
            id: 'p1',
            name: 'Player 1',
            rating: 80,
            role: 'BATSMAN' as any,
            nationality: 'India',
            basePrice: 50,
            isOverseas: false,
            age: 25,
          },
          {
            id: 'p2',
            name: 'Player 2',
            rating: 90,
            role: 'BOWLER' as any,
            nationality: 'India',
            basePrice: 50,
            isOverseas: false,
            age: 27,
          },
        ],
        rtmCardsRemaining: 2,
        isUserControlled: true,
      };

      const strength = simulator.calculateTeamStrength(team);
      // Average rating is 85, plus balance bonus for having 2 different roles (4 points)
      expect(strength).toBe(89);
    });
  });

  describe('simulateMatch', () => {
    it('should return a completed match with a winner', () => {
      const homeTeam: Team = {
        id: 'home',
        name: 'Home Team',
        purse: 5000,
        squad: [
          {
            id: 'p1',
            name: 'Player 1',
            rating: 85,
            role: 'BATSMAN' as any,
            nationality: 'India',
            basePrice: 50,
            isOverseas: false,
            age: 25,
          },
        ],
        rtmCardsRemaining: 2,
        isUserControlled: true,
      };

      const awayTeam: Team = {
        id: 'away',
        name: 'Away Team',
        purse: 5000,
        squad: [
          {
            id: 'p2',
            name: 'Player 2',
            rating: 80,
            role: 'BOWLER' as any,
            nationality: 'India',
            basePrice: 50,
            isOverseas: false,
            age: 27,
          },
        ],
        rtmCardsRemaining: 2,
        isUserControlled: false,
        strategyProfile: AIStrategyProfile.Balanced,
      };

      const match = simulator.simulateMatch(homeTeam, awayTeam);

      expect(match.homeTeam).toBe('home');
      expect(match.awayTeam).toBe('away');
      expect(match.completed).toBe(true);
      expect(['home', 'away']).toContain(match.winner);
    });
  });

  describe('generateStandings', () => {
    it('should handle empty matches array', () => {
      const standings = simulator.generateStandings([]);
      expect(standings).toEqual([]);
    });

    it('should calculate standings correctly with various win/loss scenarios', () => {
      const matches = [
        {
          id: 'm1',
          homeTeam: 'team1',
          awayTeam: 'team2',
          winner: 'team1',
          completed: true,
        },
        {
          id: 'm2',
          homeTeam: 'team1',
          awayTeam: 'team3',
          winner: 'team1',
          completed: true,
        },
        {
          id: 'm3',
          homeTeam: 'team2',
          awayTeam: 'team3',
          winner: 'team3',
          completed: true,
        },
      ];

      const standings = simulator.generateStandings(matches);

      // team1: 2 wins, 0 losses, 4 points
      // team3: 1 win, 1 loss, 2 points
      // team2: 0 wins, 2 losses, 0 points
      expect(standings).toHaveLength(3);
      expect(standings[0].teamId).toBe('team1');
      expect(standings[0].wins).toBe(2);
      expect(standings[0].losses).toBe(0);
      expect(standings[0].points).toBe(4);

      expect(standings[1].teamId).toBe('team3');
      expect(standings[1].wins).toBe(1);
      expect(standings[1].losses).toBe(1);
      expect(standings[1].points).toBe(2);

      expect(standings[2].teamId).toBe('team2');
      expect(standings[2].wins).toBe(0);
      expect(standings[2].losses).toBe(2);
      expect(standings[2].points).toBe(0);
    });

    it('should sort teams by wins in descending order', () => {
      const matches = [
        {
          id: 'm1',
          homeTeam: 'teamA',
          awayTeam: 'teamB',
          winner: 'teamB',
          completed: true,
        },
        {
          id: 'm2',
          homeTeam: 'teamC',
          awayTeam: 'teamA',
          winner: 'teamC',
          completed: true,
        },
        {
          id: 'm3',
          homeTeam: 'teamB',
          awayTeam: 'teamC',
          winner: 'teamC',
          completed: true,
        },
      ];

      const standings = simulator.generateStandings(matches);

      // teamC: 2 wins
      // teamB: 1 win
      // teamA: 0 wins
      expect(standings[0].teamId).toBe('teamC');
      expect(standings[0].wins).toBe(2);
      expect(standings[1].teamId).toBe('teamB');
      expect(standings[1].wins).toBe(1);
      expect(standings[2].teamId).toBe('teamA');
      expect(standings[2].wins).toBe(0);
    });
  });
});
