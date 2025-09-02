// Uber-inspired Design System for FoodiDeals
export const COLORS = {
  // Primary Colors (Uber-inspired)
  primary: '#000000',           // Uber Black
  primaryLight: '#333333',      // Light Black
  secondary: '#276EF1',         // Uber Blue
  accent: '#FF6B35',           // FoodiDeals Orange (keeping brand color)
  
  // Background Colors
  background: '#FFFFFF',        // Pure White
  backgroundSecondary: '#F6F6F6', // Light Gray
  backgroundTertiary: '#EEEEEE', // Lighter Gray
  
  // Text Colors
  textPrimary: '#000000',       // Black
  textSecondary: '#8A8A8A',     // Gray
  textTertiary: '#CDCDCD',      // Light Gray
  textInverse: '#FFFFFF',       // White
  
  // Status Colors
  success: '#04A96D',           // Green
  warning: '#FFC043',           // Yellow
  error: '#FF5722',             // Red
  info: '#276EF1',              // Blue
  
  // Card and Surface Colors
  cardBackground: '#FFFFFF',
  cardShadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.4)',
  
  // Border Colors
  border: '#EEEEEE',
  borderLight: '#F6F6F6',
  borderDark: '#CDCDCD',
};

export const TYPOGRAPHY = {
  // Font Families (Uber uses custom fonts, we'll use system fonts)
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },
  
  // Font Sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 36,
    '6xl': 48,
  },
  
  // Font Weights
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
  
  // Line Heights
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const RADIUS = {
  none: 0,
  sm: 4,
  base: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
};

export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  base: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const LAYOUT = {
  // Screen Padding
  screenPadding: SPACING.base,
  
  // Component Heights
  buttonHeight: 48,
  inputHeight: 56,
  tabBarHeight: 60,
  headerHeight: 56,
  
  // Border Widths
  borderWidth: {
    none: 0,
    thin: 0.5,
    base: 1,
    thick: 2,
  },
};

// Animation Timings (Uber-style smooth animations)
export const ANIMATIONS = {
  fast: 200,
  normal: 300,
  slow: 500,
  
  // Easing
  easing: {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
};

// Common Styles
export const COMMON_STYLES = {
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: LAYOUT.screenPadding,
  },
  
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  card: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    ...SHADOWS.base,
  },
  
  button: {
    height: LAYOUT.buttonHeight,
    borderRadius: RADIUS.base,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  
  input: {
    height: LAYOUT.inputHeight,
    borderRadius: RADIUS.base,
    paddingHorizontal: SPACING.base,
    fontSize: TYPOGRAPHY.fontSize.base,
    borderWidth: LAYOUT.borderWidth.base,
    borderColor: COLORS.border,
  },
  
  text: {
    color: COLORS.textPrimary,
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.normal,
  },
  
  textSecondary: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.normal,
  },
};

export default {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  RADIUS,
  SHADOWS,
  LAYOUT,
  ANIMATIONS,
  COMMON_STYLES,
};
