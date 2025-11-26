/**
 * StandingsTable - displays league standings sorted by wins
 * Requirements: 8.4, 8.5
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TeamStanding, Team } from '../models/types';

interface StandingsTableProps {
  standings: TeamStanding[];
  teams: Team[];
  userTeamId?: string;
}

export const StandingsTable: React.FC<StandingsTableProps> = ({
  standings,
  teams,
  userTeamId,
}) => {
  // Create a map for quick team lookup
  const teamMap = new Map(teams.map((team) => [team.id, team]));

  const renderRow = (standing: TeamStanding, index: number) => {
    const team = teamMap.get(standing.teamId);
    const isUserTeam = standing.teamId === userTeamId;
    
    const accessibilityLabel = `${isUserTeam ? 'Your team, ' : ''}Rank ${index + 1}, ${team?.name || 'Unknown Team'}, Wins ${standing.wins}, Losses ${standing.losses}, Points ${standing.points}`;

    return (
      <View
        key={standing.teamId}
        style={[styles.row, isUserTeam && styles.userTeamRow]}
        accessible={true}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="summary"
      >
        <Text style={[styles.cell, styles.rankCell, isUserTeam && styles.userTeamText]}>
          {index + 1}
        </Text>
        <Text
          style={[styles.cell, styles.teamCell, isUserTeam && styles.userTeamText]}
          numberOfLines={1}
        >
          {team?.name || 'Unknown Team'}
        </Text>
        <Text style={[styles.cell, styles.statCell, isUserTeam && styles.userTeamText]}>
          {standing.wins}
        </Text>
        <Text style={[styles.cell, styles.statCell, isUserTeam && styles.userTeamText]}>
          {standing.losses}
        </Text>
        <Text style={[styles.cell, styles.statCell, isUserTeam && styles.userTeamText]}>
          {standing.points}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View 
        style={styles.headerRow}
        accessible={true}
        accessibilityLabel="League standings table. Columns: Rank, Team, Wins, Losses, Points"
        accessibilityRole="header"
      >
        <Text style={[styles.headerCell, styles.rankCell]}>Rank</Text>
        <Text style={[styles.headerCell, styles.teamCell]}>Team</Text>
        <Text style={[styles.headerCell, styles.statCell]}>W</Text>
        <Text style={[styles.headerCell, styles.statCell]}>L</Text>
        <Text style={[styles.headerCell, styles.statCell]}>Pts</Text>
      </View>

      {/* Data Rows */}
      {standings.map((standing, index) => renderRow(standing, index))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#1976D2', // WCAG AA compliant blue
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  headerCell: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  userTeamRow: {
    backgroundColor: '#E3F2FD',
  },
  cell: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  userTeamText: {
    fontWeight: 'bold',
    color: '#1565C0', // WCAG AA compliant blue (contrast ratio 5.74:1)
  },
  rankCell: {
    width: 50,
  },
  teamCell: {
    flex: 1,
    textAlign: 'left',
    paddingHorizontal: 8,
  },
  statCell: {
    width: 40,
  },
});
