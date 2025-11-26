/**
 * League state slice - manages league season state with Redux Toolkit
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LeagueSeason, Team, Match, TeamStanding } from '../../models/types';
import { LeagueSimulator } from '../../services/LeagueSimulator';
import type { RootState } from '../index';
import { loadLeagueState } from '../thunks/persistenceThunks';

// Initial state
const initialState: LeagueSeason = {
  teams: [],
  fixtures: [],
  standings: [],
};

// Create service instance
const leagueSimulator = new LeagueSimulator();

const leagueSlice = createSlice({
  name: 'league',
  initialState,
  reducers: {
    // Initialize league season with teams from auction
    initializeLeague: (state, action: PayloadAction<{ teams: Team[] }>) => {
      const { teams } = action.payload;
      
      // Generate fixtures
      const fixtures = leagueSimulator.generateFixtures(teams);
      
      // Initialize empty standings
      const standings: TeamStanding[] = teams.map((team) => ({
        teamId: team.id,
        wins: 0,
        losses: 0,
        points: 0,
      }));

      state.teams = teams;
      state.fixtures = fixtures;
      state.standings = standings;
    },

    // Simulate a single match
    simulateMatch: (state, action: PayloadAction<{ matchId: string }>) => {
      const { matchId } = action.payload;
      
      // Find the match
      const matchIndex = state.fixtures.findIndex((m) => m.id === matchId);
      if (matchIndex === -1) {
        console.error('Match not found:', matchId);
        return;
      }

      const match = state.fixtures[matchIndex];
      
      // Find the teams
      const homeTeam = state.teams.find((t) => t.id === match.homeTeam);
      const awayTeam = state.teams.find((t) => t.id === match.awayTeam);

      if (!homeTeam || !awayTeam) {
        console.error('Teams not found for match:', matchId);
        return;
      }

      // Simulate the match
      const simulatedMatch = leagueSimulator.simulateMatch(homeTeam, awayTeam);
      
      // Update the match in fixtures
      state.fixtures[matchIndex] = {
        ...match,
        winner: simulatedMatch.winner,
        completed: true,
      };

      // Update standings
      state.standings = leagueSimulator.generateStandings(state.fixtures);
    },

    // Simulate all remaining matches
    simulateAllMatches: (state) => {
      // Get all incomplete matches
      const incompleteMatches = state.fixtures.filter((m) => !m.completed);

      // Simulate each match
      incompleteMatches.forEach((match) => {
        const homeTeam = state.teams.find((t) => t.id === match.homeTeam);
        const awayTeam = state.teams.find((t) => t.id === match.awayTeam);

        if (homeTeam && awayTeam) {
          const simulatedMatch = leagueSimulator.simulateMatch(
            homeTeam,
            awayTeam
          );

          // Find and update the match
          const matchIndex = state.fixtures.findIndex((m) => m.id === match.id);
          if (matchIndex !== -1) {
            state.fixtures[matchIndex] = {
              ...match,
              winner: simulatedMatch.winner,
              completed: true,
            };
          }
        }
      });

      // Update standings after all matches
      state.standings = leagueSimulator.generateStandings(state.fixtures);
    },

    // Update standings (can be called manually if needed)
    updateStandings: (state) => {
      state.standings = leagueSimulator.generateStandings(state.fixtures);
    },

    // Reset league to initial state
    resetLeague: () => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    // Handle loading league state from persistence
    builder.addCase(loadLeagueState.fulfilled, (state, action) => {
      if (action.payload) {
        return action.payload;
      }
    });
  },
});

// Export actions
export const {
  initializeLeague,
  simulateMatch,
  simulateAllMatches,
  updateStandings,
  resetLeague,
} = leagueSlice.actions;

// Selectors
export const selectLeagueState = (state: RootState) => state.league;
export const selectLeagueTeams = (state: RootState) => state.league.teams;
export const selectFixtures = (state: RootState) => state.league.fixtures;
export const selectStandings = (state: RootState) => state.league.standings;

// Derived selectors
export const selectUserTeamMatches = (state: RootState) => {
  const userTeam = state.league.teams.find((team) => team.isUserControlled);
  if (!userTeam) return [];

  return state.league.fixtures.filter(
    (match) =>
      match.homeTeam === userTeam.id || match.awayTeam === userTeam.id
  );
};

export const selectCompletedMatches = (state: RootState) =>
  state.league.fixtures.filter((match) => match.completed);

export const selectIncompleteMatches = (state: RootState) =>
  state.league.fixtures.filter((match) => !match.completed);

export const selectChampion = (state: RootState) => {
  const standings = state.league.standings;
  if (standings.length === 0) return null;

  // Sort by wins (descending) and return top team
  const sortedStandings = [...standings].sort((a, b) => b.wins - a.wins);
  const championId = sortedStandings[0].teamId;

  return state.league.teams.find((team) => team.id === championId);
};

export const selectUserTeamStanding = (state: RootState) => {
  const userTeam = state.league.teams.find((team) => team.isUserControlled);
  if (!userTeam) return null;

  return state.league.standings.find(
    (standing) => standing.teamId === userTeam.id
  );
};

// Export reducer
export default leagueSlice.reducer;
