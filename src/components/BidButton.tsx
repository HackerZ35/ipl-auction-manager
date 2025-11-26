/**
 * BidButton component - touch-friendly button for placing bids
 * Requirements: 9.1, 9.2, 9.3
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface BidButtonProps {
  nextBidAmount: number;
  onPress: () => void;
  disabled?: boolean;
  validationError?: string;
}

export const BidButton: React.FC<BidButtonProps> = ({
  nextBidAmount,
  onPress,
  disabled = false,
  validationError,
}) => {
  const formatPrice = (price: number): string => {
    if (price >= 100) {
      return `₹${(price / 100).toFixed(2)} Cr`;
    }
    return `₹${price} L`;
  };

  const accessibilityLabel = disabled
    ? `Cannot place bid. ${validationError || 'Bidding not available'}`
    : `Place bid for ${formatPrice(nextBidAmount)}`;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          disabled && styles.buttonDisabled,
        ]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
        accessible={true}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityHint={disabled ? undefined : 'Double tap to place your bid on the current player'}
      >
        <Text style={[styles.buttonText, disabled && styles.buttonTextDisabled]}>
          {disabled ? 'Cannot Bid' : 'Place Bid'}
        </Text>
        <Text style={[styles.amountText, disabled && styles.amountTextDisabled]}>
          {formatPrice(nextBidAmount)}
        </Text>
      </TouchableOpacity>
      {validationError && disabled && (
        <View style={styles.errorContainer} accessible={true} accessibilityRole="alert">
          <Text style={styles.errorText}>⚠️ {validationError}</Text>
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
    backgroundColor: '#2E7D32', // WCAG AA compliant green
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
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  buttonTextDisabled: {
    color: '#666666',
  },
  amountText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  amountTextDisabled: {
    color: '#666666',
  },
  errorContainer: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    textAlign: 'center',
  },
});
