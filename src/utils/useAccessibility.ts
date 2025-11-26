/**
 * Accessibility hook - respects system preferences
 * Requirements: 9.1
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

interface AccessibilityPreferences {
  isReduceMotionEnabled: boolean;
  isScreenReaderEnabled: boolean;
}

/**
 * Hook to access system accessibility preferences
 * Respects user's system settings for reduced motion and screen readers
 */
export const useAccessibility = (): AccessibilityPreferences => {
  const [isReduceMotionEnabled, setIsReduceMotionEnabled] = useState(false);
  const [isScreenReaderEnabled, setIsScreenReaderEnabled] = useState(false);

  useEffect(() => {
    // Check if screen reader is enabled
    AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      setIsScreenReaderEnabled(enabled);
    });

    // Check if reduce motion is enabled
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
        setIsReduceMotionEnabled(enabled);
      });
    }

    // Listen for changes to screen reader status
    const screenReaderChangedSubscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      (enabled) => {
        setIsScreenReaderEnabled(enabled);
      }
    );

    // Listen for changes to reduce motion status
    const reduceMotionChangedSubscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        setIsReduceMotionEnabled(enabled);
      }
    );

    // Cleanup subscriptions
    return () => {
      screenReaderChangedSubscription.remove();
      reduceMotionChangedSubscription.remove();
    };
  }, []);

  return {
    isReduceMotionEnabled,
    isScreenReaderEnabled,
  };
};

/**
 * Get animation duration based on reduce motion preference
 * @param normalDuration - Normal animation duration in ms
 * @param isReduceMotionEnabled - Whether reduce motion is enabled
 * @returns Animation duration (0 if reduce motion is enabled, normal otherwise)
 */
export const getAnimationDuration = (
  normalDuration: number,
  isReduceMotionEnabled: boolean
): number => {
  return isReduceMotionEnabled ? 0 : normalDuration;
};
