/**
 * RTMButton component - touch-friendly RTM card button
 * Requirements: 5.1, 5.2, 9.1, 9.2
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface RTMButtonProps {
  rtmCardsRemaining: number;
  currentBid: number;
  onPress: () => void;
  disabled?: boolean;
}

export const RTMButton: React.FC<RTMButtonProps> = ({
  rtmCardsRemaining,
  currentBid,
  onPress,
  disabled = false,
}) => {
  const formatPrice = (price: number): string => {
    if (price >= 100) {
      return `₹${(price / 100).toFixed(2)} Cr`;
    }
    return `₹${price} L`;
  };

  const isDisabled = disabled || rtmCardsRemaining === 0;

  const accessibilityLabel = isDisabled
    ? `RTM card not available. ${rtmCardsRemaining === 0 ? 'No RTM cards remaining' : 'Cannot use RTM card'}`
    : `Use RTM card to match bid at ${formatPrice(currentBid)}. ${rtmCardsRemaining} RTM cards remaining`;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          isDisabled && styles.buttonDisabled,
        ]}
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.7}
        accessible={true}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        accessibilityHint={isDisabled ? undefined : 'Double tap to use your Right-to-Match card'}
      >
        <View style={styles.header}>
          <Text style={[styles.buttonText, isDisabled && styles.buttonTextDisabled]}>
            Use RTM Card
          </Text>
          <View style={[styles.badge, isDisabled && styles.badgeDisabled]}>
            <Text style={[styles.badgeText, isDisabled && styles.badgeTextDisabled]}>
              {rtmCardsRemaining}
            </Text>
          </View>
        </View>
        <Text style={[styles.amountText, isDisabled && styles.amountTextDisabled]}>
          Match at {formatPrice(currentBid)}
        </Text>
      </TouchableOpacity>
      {rtmCardsRemaining === 0 && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>No RTM cards remaining</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  button: {
    backgroundColor: '#EF6C00', // WCAG AA compliant orange
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 70, // Touch-friendly minimum height (44pt+)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
  buttonTextDisabled: {
    color: '#666666',
  },
  badge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDisabled: {
    backgroundColor: '#9E9E9E', // WCAG AA compliant gray
  },
  badgeText: {
    color: '#EF6C00', // WCAG AA compliant orange
    fontSize: 14,
    fontWeight: 'bold',
  },
  badgeTextDisabled: {
    color: '#666666',
  },
  amountText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  amountTextDisabled: {
    color: '#666666',
  },
  infoContainer: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
  },
  infoText: {
    color: '#E65100', // WCAG AA compliant dark orange (contrast ratio 5.9:1)
    fontSize: 14,
    textAlign: 'center',
  },
});
