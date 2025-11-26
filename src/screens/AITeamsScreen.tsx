/**
 * AITeamsScreen - displays all AI teams with their strategy profiles
 * Requirements: 6.3, 11.3, 7.5
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useAppSelector } from '../store/hooks';
import { selectAITeams } from '../store/slices/auctionSlice';
import { AITeamCard } from '../components/AITeamCard';
import { Team } from '../models/types';

export const AITeamsScreen: React.FC = () => {
  // Subscribe to AI team state updates (Requirements: 7.5, 11.3)
  const aiTeams = useAppSelector(selectAITeams);

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.headerTitle}>AI Teams</Text>
      <Text style={styles.headerSubtitle}>
        {aiTeams.length} Computer-Controlled Teams
      </Text>
    </View>
  );

  const renderTeam = ({ item }: { item: Team }) => {
    // Render AI team card without exposing hidden valuations (Requirements: 7.5)
    // The AITeamCard component only displays visible information:
    // - Team name, strategy profile, purse, squad size, overseas count, RTM cards
    // - Hidden AI valuations are NOT displayed
    return <AITeamCard team={item} />;
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>No AI teams available</Text>
      <Text style={styles.emptyStateSubtext}>
        Start the auction to see AI teams
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={aiTeams}
        renderItem={renderTeam}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  listContent: {
    paddingBottom: 16,
  },
  headerContainer: {
    backgroundColor: '#1976D2', // WCAG AA compliant blue
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginBottom: 16,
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
