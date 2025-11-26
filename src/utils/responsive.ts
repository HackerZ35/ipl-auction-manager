/**
 * Responsive layout utilities for different device sizes
 * Requirements: 9.1, 9.3
 */

import { Dimensions, Platform, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Device size categories
export enum DeviceSize {
  Small = 'SMALL',     // < 375px width (iPhone SE, small Android)
  Medium = 'MEDIUM',   // 375-414px width (iPhone 12/13/14, standard Android)
  Large = 'LARGE',     // > 414px width (iPhone Pro Max, large Android)
  Tablet = 'TABLET',   // > 600px width (iPads, Android tablets)
}

/**
 * Get the current device size category
 */
export const getDeviceSize = (): DeviceSize => {
  if (SCREEN_WIDTH >= 600) {
    return DeviceSize.Tablet;
  } else if (SCREEN_WIDTH > 414) {
    return DeviceSize.Large;
  } else if (SCREEN_WIDTH >= 375) {
    return DeviceSize.Medium;
  } else {
    return DeviceSize.Small;
  }
};

/**
 * Check if device is a tablet
 */
export const isTablet = (): boolean => {
  return getDeviceSize() === DeviceSize.Tablet;
};

/**
 * Check if device is a small phone
 */
export const isSmallDevice = (): boolean => {
  return getDeviceSize() === DeviceSize.Small;
};

/**
 * Scale a value based on device width
 * Useful for responsive font sizes and spacing
 */
export const scale = (size: number): number => {
  const baseWidth = 375; // iPhone 11/12/13 width
  return (SCREEN_WIDTH / baseWidth) * size;
};

/**
 * Scale vertically based on device height
 */
export const verticalScale = (size: number): number => {
  const baseHeight = 812; // iPhone 11/12/13 height
  return (SCREEN_HEIGHT / baseHeight) * size;
};

/**
 * Moderate scale - less aggressive scaling
 * Good for font sizes
 */
export const moderateScale = (size: number, factor: number = 0.5): number => {
  return size + (scale(size) - size) * factor;
};

/**
 * Get responsive font size based on device
 */
export const getFontSize = (baseSize: number): number => {
  const deviceSize = getDeviceSize();
  
  switch (deviceSize) {
    case DeviceSize.Small:
      return baseSize * 0.9; // 10% smaller on small devices
    case DeviceSize.Tablet:
      return baseSize * 1.2; // 20% larger on tablets
    default:
      return baseSize;
  }
};

/**
 * Get responsive spacing based on device
 */
export const getSpacing = (baseSpacing: number): number => {
  const deviceSize = getDeviceSize();
  
  switch (deviceSize) {
    case DeviceSize.Small:
      return baseSpacing * 0.85; // Tighter spacing on small devices
    case DeviceSize.Tablet:
      return baseSpacing * 1.3; // More spacing on tablets
    default:
      return baseSpacing;
  }
};

/**
 * Get minimum touch target size (44pt minimum per iOS HIG)
 * Requirements: 9.2
 */
export const getMinTouchTarget = (): number => {
  return Platform.OS === 'ios' ? 44 : 48; // iOS: 44pt, Android: 48dp
};

/**
 * Check if touch target meets minimum size requirements
 */
export const isTouchTargetValid = (width: number, height: number): boolean => {
  const minSize = getMinTouchTarget();
  return width >= minSize && height >= minSize;
};

/**
 * Get device pixel ratio
 */
export const getPixelRatio = (): number => {
  return PixelRatio.get();
};

/**
 * Convert dp to pixels
 */
export const dpToPixels = (dp: number): number => {
  return PixelRatio.getPixelSizeForLayoutSize(dp);
};

/**
 * Get screen dimensions
 */
export const getScreenDimensions = () => {
  return {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    pixelRatio: getPixelRatio(),
    deviceSize: getDeviceSize(),
    isTablet: isTablet(),
    isSmallDevice: isSmallDevice(),
  };
};

/**
 * Log device information for debugging
 */
export const logDeviceInfo = (): void => {
  const info = getScreenDimensions();
  console.log('Device Information:', {
    ...info,
    platform: Platform.OS,
    platformVersion: Platform.Version,
  });
};
