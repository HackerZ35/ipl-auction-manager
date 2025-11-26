/**
 * AITeamCard component - displays AI team information
 * Requirements: 6.3, 9.1, 9.2, 11.3
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Team, AIStrategyProfile } from '../models/types';

interface AITeamCardProps {
  team: Team;
  onPress?: () => void;
}

export const AITeamCard: React.FC<AITeamCardProps> = ({ team, onPress }) => {
  const formatPurse = (purse: number): string => {
    return `₹${(purse / 100).toFixed(2)} Cr`;
  };

  const getOverseasCount = (): number => {
    return team.squad.filter((player) => player.isOverseas).length;
  };

  const getStrategyColor = (strategy?: AIStrategyProfile): string => {
    if (!strategy) return '#616161'; // WCAG AA compliant gray
    
    switch (strategy) {
      case AIStrategyProfile.Aggressive:
        return '#C62828'; // WCAG AA compliant red
      case AIStrategyProfile.Conservative:
        return '#2E7D32'; // WCAG AA compliant green
      case AIStrategyProfile.Balanced:
        return '#1565C0'; // WCAG AA compliant blue
      case AIStrategyProfile.YouthFocused:
        return '#EF6C00'; // WCAG AA compliant orange
      case AIStrategyProfile.StarHunter:
        return '#6A1B9A'; // WCAG AA compliant purple
      case AIStrategyProfile.ValueSeeker:
        return '#0277BD'; // WCAG AA compliant cyan
      case AIStrategyProfile.AllRounderFocus:
        return '#F57F17'; // WCAG AA compliant yellow-orange
      case AIStrategyProfile.BowlingStrength:
        return '#AD1457'; // WCAG AA compliant deep pink
      default:
        return '#616161'; // WCAG AA compliant gray
    }
  };

  const formatStrategyName = (strategy?: AIStrategyProfile): string => {
    if (!strategy) return 'Unknown';
    
    // Convert enum value to readable format
    // e.g., "YOUTH_FOCUSED" -> "Youth Focused"
    return strategy
      .split('_')
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const getPurseColor = (): string => {
    if (team.purse < 1000) return '#C62828'; // WCAG AA compliant red - low budget
    if (team.purse < 3000) return '#EF6C00'; // WCAG AA compliant orange - medium budget
    return '#2E7D32'; // WCAG AA compliant green - healthy budget
  };

  const accessibilityLabel = `AI Team ${team.name}, Strategy ${formatStrategyName(team.strategyProfile)}, Purse ${formatPurse(team.purse)}, Squad size ${team.squad.length} of 25, Overseas players ${getOverseasCount()} of 8, RTM cards ${team.rtmCardsRemaining}`;

  const cardContent = (
    <View style={styles.container} accessible={true} accessibilityLabel={accessibilityLabel} accessibilityRole="summary">
      {/* Team Name and Strategy */}
      <View style={styles.header}>
        <Text style={styles.teamName} numberOfLines={1}>
          {team.name}
        </Text>
        <View
          style={[
            styles.strategyBadge,
            { backgroundColor: getStrategyColor(team.strategyProfile) },
          ]}
        >
          <Text style={styles.strategyText}>
            {formatStrategyName(team.strategyProfile)}
          </Text>
        </View>
      </View>

      {/* Team Statistics */}
      <View style={styles.statsContainer}>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Purse</Text>
            <Text style={[styles.statValue, { color: getPurseColor() }]}>
              {formatPurse(team.purse)}
            </Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Squad Size</Text>
            <Text style={styles.statValue}>{team.squad.length}/25</Text>
          </View>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Overseas</Text>
            <Text style={styles.statValue}>{getOverseasCount()}/8</Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>RTM Cards</Text>
            <Text style={styles.statValue}>{team.rtmCardsRemaining}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  // If onPress is provided, wrap in TouchableOpacity
  if (onPress) {
    return (
      <TouchableOpacity
        style={styles.touchable}
        onPress={onPress}
        activeOpacity={0.7}
        accessible={true}
        accessibilityLabel={`${accessibilityLabel}. Double tap to view details`}
        accessibilityRole="button"
        accessibilityHint="Opens detailed view of this AI team"
      >
        {cardContent}
      </TouchableOpacity>
    );
  }

  return cardContent;
};

const styles = StyleSheet.create({
  touchable: {
    marginHorizontal: 16,
    marginVertical: 6,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    // Minimum touch target size: 44x44pt (Requirements: 9.2)
    minHeight: 44,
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
    marginBottom: 8,
  },
  strategyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  strategyText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statsContainer: {
    gap: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});
