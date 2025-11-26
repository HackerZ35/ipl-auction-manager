/**
 * TeamInfoPanel component - displays team information
 * Requirements: 11.5
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Team } from '../models/types';

interface TeamInfoPanelProps {
  team: Team;
}

export const TeamInfoPanel: React.FC<TeamInfoPanelProps> = ({ team }) => {
  const formatPurse = (purse: number): string => {
    return `₹${(purse / 100).toFixed(2)} Cr`;
  };

  const getOverseasCount = (): number => {
    return team.squad.filter((player) => player.isOverseas).length;
  };

  const getPurseColor = (): string => {
    if (team.purse < 1000) return '#C62828'; // WCAG AA compliant red - low budget
    if (team.purse < 3000) return '#EF6C00'; // WCAG AA compliant orange - medium budget
    return '#2E7D32'; // WCAG AA compliant green - healthy budget
  };

  const accessibilityLabel = `Team ${team.name}: Purse ${formatPurse(team.purse)}, Squad size ${team.squad.length} of 25, Overseas players ${getOverseasCount()} of 8, RTM cards ${team.rtmCardsRemaining}`;

  return (
    <View style={styles.container} accessible={true} accessibilityLabel={accessibilityLabel} accessibilityRole="summary">
      <View style={styles.header}>
        <Text style={styles.teamName}>{team.name}</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Purse</Text>
          <Text style={[styles.statValue, { color: getPurseColor() }]}>
            {formatPurse(team.purse)}
          </Text>
        </View>

        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Squad Size</Text>
          <Text style={styles.statValue}>
            {team.squad.length}/25
          </Text>
        </View>

        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Overseas</Text>
          <Text style={styles.statValue}>
            {getOverseasCount()}/8
          </Text>
        </View>

        <View style={styles.statItem}>
          <Text style={styles.statLabel}>RTM Cards</Text>
          <Text style={styles.statValue}>
            {team.rtmCardsRemaining}
          </Text>
        </View>
      </View>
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
  header: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  teamName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});
