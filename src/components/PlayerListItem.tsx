/**
 * PlayerListItem component - displays player in list format
 * Requirements: 11.2
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player, PlayerRole } from '../models/types';

interface PlayerListItemProps {
  player: Player;
  purchasePrice?: number; // in Lakhs
}

// Memoize component to prevent unnecessary re-renders in FlatList
export const PlayerListItem: React.FC<PlayerListItemProps> = React.memo(({
  player,
  purchasePrice,
}) => {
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

  const priceText = purchasePrice !== undefined 
    ? `Bought for ${formatPrice(purchasePrice)}`
    : `Base price ${formatPrice(player.basePrice)}`;
  
  const accessibilityLabel = `${player.name}, ${player.isOverseas ? 'Overseas, ' : ''}${player.role}, Rating ${player.rating}, ${priceText}`;

  return (
    <View style={styles.container} accessible={true} accessibilityLabel={accessibilityLabel} accessibilityRole="summary">
      <View style={styles.leftSection}>
        <View style={styles.nameRow}>
          <Text style={styles.playerName} numberOfLines={1}>
            {player.name}
          </Text>
          {player.isOverseas && (
            <View style={styles.overseasBadge}>
              <Text style={styles.overseasText}>OS</Text>
            </View>
          )}
        </View>
        
        <View style={styles.detailsRow}>
          <View
            style={[
              styles.roleBadge,
              { backgroundColor: getRoleColor(player.role) },
            ]}
          >
            <Text style={styles.roleText}>{player.role}</Text>
          </View>
          
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingLabel}>Rating:</Text>
            <Text style={styles.ratingValue}>{player.rating}</Text>
          </View>
        </View>
      </View>

      <View style={styles.rightSection}>
        {purchasePrice !== undefined ? (
          <>
            <Text style={styles.priceLabel}>Bought for</Text>
            <Text style={styles.priceValue}>{formatPrice(purchasePrice)}</Text>
          </>
        ) : (
          <>
            <Text style={styles.priceLabel}>Base Price</Text>
            <Text style={styles.priceValue}>
              {formatPrice(player.basePrice)}
            </Text>
          </>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  leftSection: {
    flex: 1,
    marginRight: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  overseasBadge: {
    backgroundColor: '#C62828', // WCAG AA compliant red
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    marginLeft: 6,
  },
  overseasText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  roleText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingLabel: {
    fontSize: 11,
    color: '#666',
    marginRight: 4,
  },
  ratingValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32', // WCAG AA compliant green
  },
});
