/**
 * TimerDisplay component - visual countdown with smooth animation
 * Requirements: 3.1, 9.4
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useAccessibility, getAnimationDuration } from '../utils/useAccessibility';

interface TimerDisplayProps {
  seconds: number;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({ seconds }) => {
  const { isReduceMotionEnabled } = useAccessibility();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animation when timer is low (respects reduced motion preference)
    if (seconds <= 3 && seconds > 0 && !isReduceMotionEnabled) {
      const animDuration = getAnimationDuration(200, isReduceMotionEnabled);
      
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1.2,
            duration: animDuration,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0.7,
            duration: animDuration,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: animDuration,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: animDuration,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [seconds, scaleAnim, opacityAnim, isReduceMotionEnabled]);

  const getTimerColor = (): string => {
    if (seconds <= 3) return '#C62828'; // WCAG AA compliant red - urgent
    if (seconds <= 5) return '#EF6C00'; // WCAG AA compliant orange - warning
    return '#2E7D32'; // WCAG AA compliant green - normal
  };

  const getBackgroundColor = (): string => {
    if (seconds <= 3) return '#FFE5E5';
    if (seconds <= 5) return '#FFF3E0';
    return '#E8F5E9';
  };

  const accessibilityLabel = `Bidding timer: ${seconds} seconds remaining${seconds <= 3 ? ', time running out' : ''}`;

  return (
    <View 
      style={[styles.container, { backgroundColor: getBackgroundColor() }]}
      accessible={true}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="timer"
      accessibilityLiveRegion="polite"
    >
      <Text style={styles.label}>Time Remaining</Text>
      <Animated.View
        style={[
          styles.timerCircle,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
            borderColor: getTimerColor(),
          },
        ]}
      >
        <Text style={[styles.timerText, { color: getTimerColor() }]}>
          {seconds}
        </Text>
      </Animated.View>
      <Text style={styles.secondsLabel}>seconds</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  timerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  timerText: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  secondsLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
});
