/**
 * MatchResultCard - displays match details and outcome
 * Requirements: 8.3, 8.5
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Match, Team } from '../models/types';

interface MatchResultCardProps {
  match: Match;
  teams: Team[];
}

export const MatchResultCard: React.FC<MatchResultCardProps> = ({
  match,
  teams,
}) => {
  // Create a map for quick team lookup
  const teamMap = new Map(teams.map((team) => [team.id, team]));

  const homeTeam = teamMap.get(match.homeTeam);
  const awayTeam = teamMap.get(match.awayTeam);

  const homeTeamWon = match.winner === match.homeTeam;
  const awayTeamWon = match.winner === match.awayTeam;

  const getMatchResult = () => {
    if (!match.completed) {
      return 'Match not played yet';
    }
    if (homeTeamWon) {
      return `${homeTeam?.name} won`;
    }
    if (awayTeamWon) {
      return `${awayTeam?.name} won`;
    }
    return 'Match tied';
  };

  const accessibilityLabel = `Match: ${homeTeam?.name || 'Unknown Team'} versus ${awayTeam?.name || 'Unknown Team'}. ${getMatchResult()}`;

  return (
    <View style={styles.container} accessible={true} accessibilityLabel={accessibilityLabel} accessibilityRole="summary">
      {/* Home Team */}
      <View style={styles.teamContainer}>
        <Text
          style={[
            styles.teamName,
            homeTeamWon && styles.winnerText,
            !match.completed && styles.pendingText,
          ]}
          numberOfLines={1}
        >
          {homeTeam?.name || 'Unknown Team'}
        </Text>
        {match.completed && homeTeamWon && (
          <View style={styles.winnerBadge}>
            <Text style={styles.winnerBadgeText}>W</Text>
          </View>
        )}
      </View>

      {/* VS Divider */}
      <View style={styles.divider}>
        <Text style={styles.vsText}>vs</Text>
      </View>

      {/* Away Team */}
      <View style={styles.teamContainer}>
        <Text
          style={[
            styles.teamName,
            awayTeamWon && styles.winnerText,
            !match.completed && styles.pendingText,
          ]}
          numberOfLines={1}
        >
          {awayTeam?.name || 'Unknown Team'}
        </Text>
        {match.completed && awayTeamWon && (
          <View style={styles.winnerBadge}>
            <Text style={styles.winnerBadgeText}>W</Text>
          </View>
        )}
      </View>

      {/* Match Status */}
      {!match.completed && (
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>Not Played</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  teamContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  teamName: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  winnerText: {
    fontWeight: 'bold',
    color: '#2E7D32', // WCAG AA compliant green
    fontSize: 18,
  },
  pendingText: {
    color: '#999',
  },
  winnerBadge: {
    backgroundColor: '#2E7D32', // WCAG AA compliant green
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  winnerBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  divider: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  vsText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  statusContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});
