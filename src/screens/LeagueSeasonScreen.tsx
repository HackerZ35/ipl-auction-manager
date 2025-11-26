/**
 * LeagueSeasonScreen - displays league standings, user team matches, and championship winner
 * Requirements: 8.4, 8.5
 */

import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  selectLeagueTeams,
  selectStandings,
  selectUserTeamMatches,
  selectChampion,
  selectUserTeamStanding,
  selectCompletedMatches,
  selectIncompleteMatches,
  simulateAllMatches,
} from '../store/slices/leagueSlice';
import { StandingsTable } from '../components/StandingsTable';
import { MatchResultCard } from '../components/MatchResultCard';
import { LoadingIndicator } from '../components/LoadingIndicator';

export const LeagueSeasonScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const [isSimulating, setIsSimulating] = React.useState(false);
  
  // Subscribe to league state updates (Requirements: 8.4, 8.5)
  const teams = useAppSelector(selectLeagueTeams);
  const standings = useAppSelector(selectStandings);
  const userTeamMatches = useAppSelector(selectUserTeamMatches);
  const champion = useAppSelector(selectChampion);
  const userTeamStanding = useAppSelector(selectUserTeamStanding);
  const completedMatches = useAppSelector(selectCompletedMatches);
  const incompleteMatches = useAppSelector(selectIncompleteMatches);

  // Memoize user team lookup to avoid recalculation on every render
  const userTeam = useMemo(
    () => teams.find((team) => team.isUserControlled),
    [teams]
  );

  // Handle simulate all matches button with useCallback and loading state
  const handleSimulateAll = useCallback(() => {
    setIsSimulating(true);
    
    // Simulate with a slight delay to show loading state
    setTimeout(() => {
      dispatch(simulateAllMatches());
      setIsSimulating(false);
    }, 100);
  }, [dispatch]);

  // Memoize expensive calculation
  const allMatchesCompleted = useMemo(
    () => incompleteMatches.length === 0 && completedMatches.length > 0,
    [incompleteMatches.length, completedMatches.length]
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>League Season</Text>
          <Text style={styles.headerSubtitle}>
            {allMatchesCompleted
              ? 'Season Complete'
              : `${completedMatches.length} / ${completedMatches.length + incompleteMatches.length} Matches Played`}
          </Text>
        </View>

        {/* Championship Winner Banner */}
        {allMatchesCompleted && champion && (
          <View style={styles.championBanner}>
            <Text style={styles.championLabel}>🏆 CHAMPION 🏆</Text>
            <Text style={styles.championName}>{champion.name}</Text>
            {champion.isUserControlled && (
              <Text style={styles.championSubtext}>Congratulations!</Text>
            )}
          </View>
        )}

        {/* Simulate All Button */}
        {!allMatchesCompleted && (
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[styles.simulateButton, isSimulating && styles.simulateButtonDisabled]}
              onPress={handleSimulateAll}
              activeOpacity={0.7}
              disabled={isSimulating}
            >
              <Text style={styles.simulateButtonText}>
                {isSimulating ? 'Simulating...' : 'Simulate All Matches'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Loading State During Simulation */}
        {isSimulating && (
          <View style={styles.loadingContainer}>
            <LoadingIndicator message="Simulating league matches..." size="large" />
          </View>
        )}

        {/* User Team Standing */}
        {userTeamStanding && userTeam && (
          <View style={styles.userStandingContainer}>
            <Text style={styles.sectionTitle}>Your Team Performance</Text>
            <View style={styles.userStandingCard}>
              <Text style={styles.userTeamName}>{userTeam.name}</Text>
              <View style={styles.userStatsRow}>
                <View style={styles.userStatBox}>
                  <Text style={styles.userStatLabel}>Wins</Text>
                  <Text style={styles.userStatValue}>{userTeamStanding.wins}</Text>
                </View>
                <View style={styles.userStatBox}>
                  <Text style={styles.userStatLabel}>Losses</Text>
                  <Text style={styles.userStatValue}>{userTeamStanding.losses}</Text>
                </View>
                <View style={styles.userStatBox}>
                  <Text style={styles.userStatLabel}>Points</Text>
                  <Text style={styles.userStatValue}>{userTeamStanding.points}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* League Standings Table */}
        <View style={styles.standingsContainer}>
          <Text style={styles.sectionTitle}>League Standings</Text>
          {standings.length > 0 ? (
            <StandingsTable
              standings={standings}
              teams={teams}
              userTeamId={userTeam?.id}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                No standings available yet
              </Text>
            </View>
          )}
        </View>

        {/* User Team Matches */}
        {userTeamMatches.length > 0 && (
          <View style={styles.matchesContainer}>
            <Text style={styles.sectionTitle}>Your Team's Matches</Text>
            {userTeamMatches.map((match) => (
              <MatchResultCard key={match.id} match={match} teams={teams} />
            ))}
          </View>
        )}

        {/* Empty State */}
        {teams.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              League season not started yet
            </Text>
            <Text style={styles.emptyStateSubtext}>
              Complete the auction to begin the league season
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    backgroundColor: '#1976D2', // WCAG AA compliant blue
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  championBanner: {
    backgroundColor: '#FBC02D', // WCAG AA compliant gold (contrast ratio 4.52:1 with #333)
    marginHorizontal: 16,
    marginTop: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  championLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121', // WCAG AA compliant dark text
    marginBottom: 8,
  },
  championName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121', // WCAG AA compliant dark text
    textAlign: 'center',
  },
  championSubtext: {
    fontSize: 14,
    color: '#424242', // WCAG AA compliant dark gray
    marginTop: 4,
  },
  actionContainer: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  simulateButton: {
    backgroundColor: '#2E7D32', // WCAG AA compliant green
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  simulateButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  simulateButtonDisabled: {
    backgroundColor: '#CCCCCC',
    opacity: 0.6,
  },
  loadingContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userStandingContainer: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  userStandingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userTeamName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976D2', // WCAG AA compliant blue
    marginBottom: 12,
    textAlign: 'center',
  },
  userStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  userStatBox: {
    alignItems: 'center',
  },
  userStatLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  userStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  standingsContainer: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  matchesContainer: {
    marginTop: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
