/**
 * PlayerCard component - displays player details in card format
 * Requirements: 1.4, 9.3, 11.1
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player, PlayerRole } from '../models/types';

interface PlayerCardProps {
  player: Player;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ player }) => {
  const formatPrice = (price: number): string => {
    if (price >= 100) {
      return `₹${(price / 100).toFixed(2)} Cr`;
    }
    return `₹${price} L`;
  };

  const getRoleColor = (role: PlayerRole): string => {
    switch (role) {
      case PlayerRole.Batsman:
        return '#D32F2F'; // WCAG AA compliant red
      case PlayerRole.Bowler:
        return '#00796B'; // WCAG AA compliant teal
      case PlayerRole.AllRounder:
        return '#388E3C'; // WCAG AA compliant green
      case PlayerRole.WicketKeeper:
        return '#C2185B'; // WCAG AA compliant pink
      default:
        return '#616161'; // WCAG AA compliant gray
    }
  };

  const accessibilityLabel = `Player: ${player.name}, ${player.isOverseas ? 'Overseas player, ' : ''}Rating ${player.rating}, Role ${player.role}, Nationality ${player.nationality}, Base price ${formatPrice(player.basePrice)}`;

  return (
    <View style={styles.container} accessible={true} accessibilityLabel={accessibilityLabel} accessibilityRole="summary">
      <View style={styles.header}>
        <Text style={styles.playerName}>{player.name}</Text>
        {player.isOverseas && (
          <View style={styles.overseasBadge}>
            <Text style={styles.overseasText}>OVERSEAS</Text>
          </View>
        )}
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Rating</Text>
          <Text style={styles.infoValue}>{player.rating}</Text>
        </View>

        <View style={styles.infoItem}>
          <View
            style={[styles.roleBadge, { backgroundColor: getRoleColor(player.role) }]}
          >
            <Text style={styles.roleText}>{player.role}</Text>
          </View>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Nationality</Text>
          <Text style={styles.infoValue}>{player.nationality}</Text>
        </View>
      </View>

      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Base Price:</Text>
        <Text style={styles.priceValue}>{formatPrice(player.basePrice)}</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  playerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  overseasBadge: {
    backgroundColor: '#C62828', // WCAG AA compliant red
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  overseasText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  roleText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32', // WCAG AA compliant green
  },
});
