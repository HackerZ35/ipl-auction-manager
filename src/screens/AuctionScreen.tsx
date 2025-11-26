/**
 * AuctionScreen - main auction interface
 * Requirements: 1.4, 9.1, 9.3, 9.4, 11.1, 11.5, 10.1, 10.2, 10.3, 10.4
 */

import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
  Vibration,
  Animated,
} from 'react-native';
import { useAccessibility, getAnimationDuration } from '../utils/useAccessibility';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  selectCurrentPlayer,
  selectCurrentBid,
  selectBiddingTimer,
  selectUserTeam,
  selectNextBidAmount,
  selectAuctionPhase,
  selectCurrentBidder,
  selectTeamById,
  placeBid,
  useRTMCard,
  processAIBids,
} from '../store/slices/auctionSlice';
import { PlayerCard } from '../components/PlayerCard';
import { TimerDisplay } from '../components/TimerDisplay';
import { BidButton } from '../components/BidButton';
import { RTMButton } from '../components/RTMButton';
import { TeamInfoPanel } from '../components/TeamInfoPanel';
import { Toast, ToastType } from '../components/Toast';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { AuctionPhase } from '../models/types';
import { BiddingEngine } from '../services/BiddingEngine';

export const AuctionScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const currentPlayer = useAppSelector(selectCurrentPlayer);
  const currentBid = useAppSelector(selectCurrentBid);
  const biddingTimer = useAppSelector(selectBiddingTimer);
  const userTeam = useAppSelector(selectUserTeam);
  const nextBidAmount = useAppSelector(selectNextBidAmount);
  const auctionPhase = useAppSelector(selectAuctionPhase);
  const currentBidderId = useAppSelector(selectCurrentBidder);
  const currentBidder = useAppSelector((state) =>
    currentBidderId ? selectTeamById(state, currentBidderId) : null
  );

  // Toast state for user feedback
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<ToastType>('success');

  // Animation for bid updates (Requirements: 9.4)
  const { isReduceMotionEnabled } = useAccessibility();
  const bidScaleAnim = useRef(new Animated.Value(1)).current;
  const bidOpacityAnim = useRef(new Animated.Value(1)).current;
  const playerFadeAnim = useRef(new Animated.Value(0)).current;

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  }, []);

  const formatPrice = useCallback((price: number): string => {
    if (price >= 100) {
      return `₹${(price / 100).toFixed(2)} Cr`;
    }
    return `₹${price} L`;
  }, []);

  // Memoize BiddingEngine instance to avoid recreation on every render
  const biddingEngine = useMemo(() => new BiddingEngine(), []);

  // Memoize bid validation to avoid recalculation
  const bidValidation = useMemo(() => {
    return userTeam && currentPlayer
      ? biddingEngine.validateBid(userTeam, nextBidAmount, currentBid, currentPlayer)
      : { isValid: false, reason: 'Team not found' };
  }, [biddingEngine, userTeam, currentPlayer, nextBidAmount, currentBid]);

  const canBid = bidValidation.isValid;
  const validationError = bidValidation.reason;

  // Debounce state for button presses
  const [isProcessingBid, setIsProcessingBid] = useState(false);

  // Handle bid placement - dispatch Redux action with debouncing
  const handlePlaceBid = useCallback(() => {
    if (!userTeam || !canBid || isProcessingBid) {
      if (!isProcessingBid) {
        Alert.alert('Cannot Bid', validationError || 'Invalid bid');
      }
      return;
    }

    // Debounce: prevent rapid button presses
    setIsProcessingBid(true);

    try {
      // Dispatch bid action
      dispatch(
        placeBid({
          teamId: userTeam.id,
          amount: nextBidAmount,
        })
      );

      // Haptic feedback for bid placement
      Vibration.vibrate(50);

      // Show success feedback
      showToast(`Bid placed: ${formatPrice(nextBidAmount)}`, 'success');

      // Trigger AI bids after user bid
      setTimeout(() => {
        dispatch(processAIBids());
      }, 500);
    } catch (error) {
      Alert.alert('Bid Failed', 'Unable to place bid. Please try again.');
    } finally {
      // Re-enable button after 1 second to prevent rapid presses
      setTimeout(() => {
        setIsProcessingBid(false);
      }, 1000);
    }
  }, [userTeam, canBid, isProcessingBid, validationError, dispatch, nextBidAmount, showToast, formatPrice]);

  // Debounce state for RTM button
  const [isProcessingRTM, setIsProcessingRTM] = useState(false);

  // Handle RTM card usage - dispatch Redux action with debouncing
  const handleUseRTM = useCallback(() => {
    if (!userTeam || isProcessingRTM) {
      if (!isProcessingRTM && !userTeam) {
        Alert.alert('Error', 'Team not found');
      }
      return;
    }

    if (userTeam.rtmCardsRemaining === 0) {
      Alert.alert('No RTM Cards', 'You have no RTM cards remaining');
      return;
    }

    if (currentBid === 0) {
      Alert.alert('Invalid RTM', 'Cannot use RTM when there are no bids');
      return;
    }

    if (!currentPlayer) {
      Alert.alert('Error', 'No player being auctioned');
      return;
    }

    // Debounce: prevent rapid button presses
    setIsProcessingRTM(true);

    try {
      // Dispatch RTM action
      dispatch(useRTMCard({ teamId: userTeam.id }));
      
      // Haptic feedback for RTM card usage (longer vibration for special action)
      Vibration.vibrate([0, 100, 50, 100]);
      
      // Show success feedback
      showToast(
        `RTM Card Used! ${currentPlayer.name} acquired for ${formatPrice(currentBid)}`,
        'success'
      );
    } catch (error) {
      Alert.alert('RTM Failed', 'Unable to use RTM card. Please try again.');
    } finally {
      // Re-enable button after 1.5 seconds (RTM is a more significant action)
      setTimeout(() => {
        setIsProcessingRTM(false);
      }, 1500);
    }
  }, [userTeam, isProcessingRTM, currentBid, currentPlayer, dispatch, showToast, formatPrice]);

  // Process AI bids when timer ticks (real-time updates)
  useEffect(() => {
    if (auctionPhase === AuctionPhase.PlayerBidding && biddingTimer > 0) {
      // Randomly trigger AI bids during countdown
      const shouldAIBid = Math.random() < 0.3; // 30% chance per second
      if (shouldAIBid) {
        dispatch(processAIBids());
      }
    }
  }, [biddingTimer, auctionPhase, dispatch]);

  // Fade in player card when new player appears (Requirements: 9.4)
  useEffect(() => {
    if (currentPlayer && !isReduceMotionEnabled) {
      playerFadeAnim.setValue(0);
      Animated.timing(playerFadeAnim, {
        toValue: 1,
        duration: getAnimationDuration(500, isReduceMotionEnabled),
        useNativeDriver: true,
      }).start();
    } else if (currentPlayer) {
      playerFadeAnim.setValue(1);
    }
  }, [currentPlayer?.id, playerFadeAnim, isReduceMotionEnabled]);

  // Animate bid updates (Requirements: 9.4)
  useEffect(() => {
    if (currentBid > 0 && !isReduceMotionEnabled) {
      const animDuration = getAnimationDuration(300, isReduceMotionEnabled);
      
      // Pulse animation when bid changes
      Animated.sequence([
        Animated.parallel([
          Animated.timing(bidScaleAnim, {
            toValue: 1.15,
            duration: animDuration,
            useNativeDriver: true,
          }),
          Animated.timing(bidOpacityAnim, {
            toValue: 0.8,
            duration: animDuration,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(bidScaleAnim, {
            toValue: 1,
            duration: animDuration,
            useNativeDriver: true,
          }),
          Animated.timing(bidOpacityAnim, {
            toValue: 1,
            duration: animDuration,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [currentBid, bidScaleAnim, bidOpacityAnim, isReduceMotionEnabled]);

  // Show notification when player is sold
  useEffect(() => {
    if (auctionPhase === AuctionPhase.PlayerSold && currentBidder) {
      const isUserTeam = currentBidder.id === userTeam?.id;
      const message = isUserTeam
        ? `🎉 You won! Player acquired for ${formatPrice(currentBid)}`
        : `Player sold to ${currentBidder.name} for ${formatPrice(currentBid)}`;
      
      // Haptic feedback for player sold (stronger for user win)
      if (isUserTeam) {
        Vibration.vibrate([0, 100, 100, 100, 100, 100]); // Celebration pattern
      } else {
        Vibration.vibrate(100); // Simple notification
      }
      
      showToast(message, isUserTeam ? 'success' : 'info');
    }
  }, [auctionPhase, currentBidder, currentBid, userTeam, formatPrice, showToast]);

  if (!currentPlayer) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        {auctionPhase === AuctionPhase.NotStarted ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Auction not started</Text>
          </View>
        ) : auctionPhase === AuctionPhase.Completed ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Auction completed!</Text>
          </View>
        ) : (
          <LoadingIndicator message="Loading next player..." />
        )}
      </SafeAreaView>
    );
  }

  if (!userTeam) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <LoadingIndicator message="Loading team data..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Toast notification */}
      <Toast
        message={toastMessage}
        type={toastType}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>IPL Auction</Text>
          <Text style={styles.headerSubtitle}>
            {auctionPhase === AuctionPhase.PlayerBidding
              ? 'Bidding in Progress'
              : 'Auction Active'}
          </Text>
        </View>

        {/* Current Bid Info with Animation */}
        {currentBid > 0 && (
          <Animated.View 
            style={[
              styles.currentBidContainer,
              {
                transform: [{ scale: bidScaleAnim }],
                opacity: bidOpacityAnim,
              },
            ]}
          >
            <Text style={styles.currentBidLabel}>Current Bid</Text>
            <Text style={styles.currentBidAmount}>
              {formatPrice(currentBid)}
            </Text>
            {currentBidder && (
              <Text style={styles.currentBidder}>
                by {currentBidder.name}
              </Text>
            )}
          </Animated.View>
        )}

        {/* Timer */}
        <TimerDisplay seconds={biddingTimer} />

        {/* Player Card with Fade-in Animation */}
        <Animated.View style={{ opacity: playerFadeAnim }}>
          <PlayerCard player={currentPlayer} />
        </Animated.View>

        {/* User Team Info */}
        <TeamInfoPanel team={userTeam} />

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <BidButton
            nextBidAmount={nextBidAmount}
            onPress={handlePlaceBid}
            disabled={!canBid || isProcessingBid}
            validationError={validationError}
          />

          <RTMButton
            rtmCardsRemaining={userTeam.rtmCardsRemaining}
            currentBid={currentBid}
            onPress={handleUseRTM}
            disabled={currentBid === 0 || isProcessingRTM}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    backgroundColor: '#1976D2', // WCAG AA compliant blue
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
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
  currentBidContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentBidLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  currentBidAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1976D2', // WCAG AA compliant blue
    marginBottom: 4,
  },
  currentBidder: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  actionsContainer: {
    marginTop: 8,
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
});
