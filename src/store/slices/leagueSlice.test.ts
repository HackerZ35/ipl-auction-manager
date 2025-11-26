/**
 * Unit tests for league slice
 */

// Mock AsyncStorage before any imports
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    setItem: jest.fn(),
    getItem: jest.fn(),
    multiRemove: jest.fn(),
  },
}));

import leagueReducer, {
  initializeLeague,
  simulateMatch,
  simulateAllMatches,
  updateStandings,
  resetLeague,
  selectChampion,
  selectUserTeamStanding,
} from './leagueSlice';
import { LeagueSeason, Team, PlayerRole } from '../../models/types';
import { SQUAD_RULES } from '../../models/constants';

describe('leagueSlice', () => {
  const createMockTeam = (id: string, name: string, isUser: boolean = false): Team => ({
    id,
    name,
    purse: SQUAD_RULES.INITIAL_PURSE,
    squad: [
      {
        id: `player-${id}-1`,
        name: `Player 1`,
        rating: 85,
        role: PlayerRole.Batsman,
        nationality: 'India',
        basePrice: 20,
        isOverseas: false,
        age: 25,
      },
      {
        id: `player-${id}-2`,
        name: `Player 2`,
        rating: 80,
        role: PlayerRole.Bowler,
        nationality: 'India',
        basePrice: 15,
        isOverseas: false,
        age: 27,
      },
    ],
    rtmCardsRemaining: 0,
    isUserControlled: isUser,
  });

  const mockTeams: Team[] = [
    createMockTeam('team-1', 'Team 1', true),
    createMockTeam('team-2', 'Team 2'),
    createMockTeam('team-3', 'Team 3'),
    createMockTeam('team-4', 'Team 4'),
    createMockTeam('team-5', 'Team 5'),
    createMockTeam('team-6', 'Team 6'),
    createMockTeam('team-7', 'Team 7'),
    createMockTeam('team-8', 'Team 8'),
    createMockTeam('team-9', 'Team 9'),
  ];

  describe('initializeLeague', () => {
    it('should initialize league with teams and fixtures', () => {
      const initialState: LeagueSeason = {
        teams: [],
        fixtures: [],
        standings: [],
      };

      const state = leagueReducer(
        initialState,
        initializeLeague({ teams: mockTeams })
      );

      expect(state.teams).toHaveLength(9);
      expect(state.fixtures.length).toBeGreaterThan(0);
      expect(state.standings).toHaveLength(9);
    });

    it('should initialize standings with zero wins/losses', () => {
      const initialState: LeagueSeason = {
        teams: [],
        fixtures: [],
        standings: [],
      };

      const state = leagueReducer(
        initialState,
        initializeLeague({ teams: mockTeams })
      );

      state.standings.forEach((standing) => {
        expect(standing.wins).toBe(0);
        expect(standing.losses).toBe(0);
        expect(standing.points).toBe(0);
      });
    });
  });

  describe('simulateMatch', () => {
    it('should mark match as completed and assign winner', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      const firstMatch = state.fixtures[0];
      const newState = leagueReducer(
        state,
        simulateMatch({ matchId: firstMatch.id })
      );

      const updatedMatch = newState.fixtures.find((m) => m.id === firstMatch.id);
      expect(updatedMatch?.completed).toBe(true);
      expect(updatedMatch?.winner).toBeDefined();
      expect(updatedMatch?.winner).not.toBeNull();
    });

    it('should update standings after match', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      const firstMatch = state.fixtures[0];
      const newState = leagueReducer(
        state,
        simulateMatch({ matchId: firstMatch.id })
      );

      // Check that at least one team has a win
      const totalWins = newState.standings.reduce((sum, s) => sum + s.wins, 0);
      expect(totalWins).toBeGreaterThan(0);
    });
  });

  describe('simulateAllMatches', () => {
    it('should complete all matches', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      const newState = leagueReducer(state, simulateAllMatches());

      const completedMatches = newState.fixtures.filter((m) => m.completed);
      expect(completedMatches.length).toBe(newState.fixtures.length);
    });

    it('should update all standings', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      const newState = leagueReducer(state, simulateAllMatches());

      // All teams should have played matches
      newState.standings.forEach((standing) => {
        const totalMatches = standing.wins + standing.losses;
        expect(totalMatches).toBeGreaterThan(0);
      });
    });

    it('should calculate points correctly (2 per win)', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      const newState = leagueReducer(state, simulateAllMatches());

      newState.standings.forEach((standing) => {
        expect(standing.points).toBe(standing.wins * 2);
      });
    });
  });

  describe('updateStandings', () => {
    it('should recalculate standings from fixtures', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      // Simulate some matches
      let newState = leagueReducer(
        state,
        simulateMatch({ matchId: state.fixtures[0].id })
      );
      newState = leagueReducer(
        newState,
        simulateMatch({ matchId: newState.fixtures[1].id })
      );

      // Update standings
      const updatedState = leagueReducer(newState, updateStandings());

      expect(updatedState.standings).toBeDefined();
      expect(updatedState.standings.length).toBe(9);
    });
  });

  describe('resetLeague', () => {
    it('should reset to initial state', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      const resetState = leagueReducer(state, resetLeague());

      expect(resetState.teams).toEqual([]);
      expect(resetState.fixtures).toEqual([]);
      expect(resetState.standings).toEqual([]);
    });
  });

  describe('selectors', () => {
    it('selectChampion should return team with most wins', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      const finalState = leagueReducer(state, simulateAllMatches());

      const rootState = {
        auction: {
          teams: [],
          currentPlayer: null,
          currentBid: 0,
          currentBidder: null,
          biddingTimerSeconds: 0,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: 'NOT_STARTED' as const,
        },
        league: finalState,
      };

      const champion = selectChampion(rootState);

      expect(champion).toBeDefined();
      
      // Verify champion has highest wins
      const championStanding = finalState.standings.find(
        (s) => s.teamId === champion?.id
      );
      const maxWins = Math.max(...finalState.standings.map((s) => s.wins));
      expect(championStanding?.wins).toBe(maxWins);
    });

    it('selectUserTeamStanding should return user team standing', () => {
      const state = leagueReducer(
        undefined,
        initializeLeague({ teams: mockTeams })
      );

      const finalState = leagueReducer(state, simulateAllMatches());

      const rootState = {
        auction: {
          teams: [],
          currentPlayer: null,
          currentBid: 0,
          currentBidder: null,
          biddingTimerSeconds: 0,
          playerPool: [],
          soldPlayers: [],
          auctionPhase: 'NOT_STARTED' as const,
        },
        league: finalState,
      };

      const userStanding = selectUserTeamStanding(rootState);

      expect(userStanding).toBeDefined();
      expect(userStanding?.teamId).toBe('team-1');
    });
  });
});
