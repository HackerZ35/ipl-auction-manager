/**
 * SquadScreen - displays user team's acquired players
 * Requirements: 11.2, 11.5
 */

import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useAppSelector } from '../store/hooks';
import { selectUserTeam, selectSoldPlayers } from '../store/slices/auctionSlice';
import { PlayerListItem } from '../components/PlayerListItem';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { Player } from '../models/types';

interface PlayerWithPrice extends Player {
  purchasePrice?: number;
}

export const SquadScreen: React.FC = () => {
  const userTeam = useAppSelector(selectUserTeam);
  const soldPlayers = useAppSelector(selectSoldPlayers);

  // Create a map of player IDs to purchase prices for the user team
  const playerPriceMap = useMemo(() => {
    if (!userTeam) return new Map<string, number>();
    
    const priceMap = new Map<string, number>();
    soldPlayers
      .filter((sp) => sp.team === userTeam.id)
      .forEach((sp) => {
        priceMap.set(sp.player.id, sp.finalPrice);
      });
    
    return priceMap;
  }, [soldPlayers, userTeam]);

  if (!userTeam) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <LoadingIndicator message="Loading team data..." />
      </SafeAreaView>
    );
  }

  const overseasCount = userTeam.squad.filter((p) => p.isOverseas).length;
  const totalPlayers = userTeam.squad.length;

  const formatPurse = useCallback((purse: number): string => {
    return `₹${(purse / 100).toFixed(2)} Cr`;
  }, []);

  // Memoize render functions for FlatList optimization
  const renderPlayer = useCallback(({ item }: { item: Player }) => {
    const purchasePrice = playerPriceMap.get(item.id);
    return <PlayerListItem player={item} purchasePrice={purchasePrice} />;
  }, [playerPriceMap]);

  const keyExtractor = useCallback((item: Player) => item.id, []);

  const renderHeader = useCallback(() => (
    <View style={styles.headerContainer}>
      <Text style={styles.teamName}>{userTeam.name}</Text>
      
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total Players</Text>
          <Text style={styles.statValue}>{totalPlayers}/25</Text>
        </View>
        
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Overseas</Text>
          <Text style={styles.statValue}>{overseasCount}/8</Text>
        </View>
        
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Remaining Purse</Text>
          <Text style={styles.statValue}>{formatPurse(userTeam.purse)}</Text>
        </View>
      </View>
    </View>
  ), [userTeam, totalPlayers, overseasCount, formatPurse]);

  const renderEmpty = useCallback(() => (
    <View style={styles.emptySquad}>
      <Text style={styles.emptySquadText}>No players acquired yet</Text>
      <Text style={styles.emptySquadSubtext}>
        Start bidding to build your squad!
      </Text>
    </View>
  ), []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={userTeam.squad}
        renderItem={renderPlayer}
        keyExtractor={keyExtractor}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        // Performance optimizations for virtual list
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        initialNumToRender={10}
        windowSize={10}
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
  teamName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#E3F2FD',
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  emptySquad: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptySquadText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySquadSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
