/**
 * Typography utilities - supports system font scaling
 * Requirements: 9.1
 * 
 * React Native's Text component automatically respects system font size settings.
 * These utilities provide semantic font sizes that scale appropriately.
 */

/**
 * Font size scale that respects system preferences
 * All Text components in React Native automatically scale with system settings
 */
export const FontSizes = {
  // Display sizes (for headers and titles)
  displayLarge: 28,
  displayMedium: 24,
  displaySmall: 20,
  
  // Title sizes
  titleLarge: 18,
  titleMedium: 16,
  titleSmall: 14,
  
  // Body text sizes
  bodyLarge: 16,
  bodyMedium: 14,
  bodySmall: 12,
  
  // Label sizes
  labelLarge: 14,
  labelMedium: 12,
  labelSmall: 11,
  
  // Caption sizes
  caption: 10,
};

/**
 * Font weights
 */
export const FontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semiBold: '600' as const,
  bold: '700' as const,
};

/**
 * Line heights for better readability
 * Calculated as 1.5x the font size for optimal readability
 */
export const getLineHeight = (fontSize: number): number => {
  return Math.round(fontSize * 1.5);
};
