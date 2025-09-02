import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator,
  View 
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, LAYOUT } from '../../constants/theme';

const UberButton = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  size = 'large', 
  disabled = false, 
  loading = false, 
  icon = null,
  style = {},
  textStyle = {},
  ...props 
}) => {
  const getButtonStyle = () => {
    const baseStyle = styles.button;
    const sizeStyle = styles[size];
    const variantStyle = styles[variant];
    const disabledStyle = disabled ? styles.disabled : {};
    
    return [baseStyle, sizeStyle, variantStyle, disabledStyle, style];
  };

  const getTextStyle = () => {
    const baseTextStyle = styles.text;
    const variantTextStyle = styles[`${variant}Text`];
    const sizeTextStyle = styles[`${size}Text`];
    
    return [baseTextStyle, variantTextStyle, sizeTextStyle, textStyle];
  };

  return (
    <TouchableOpacity 
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'primary' ? COLORS.textInverse : COLORS.primary} 
          size="small" 
        />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={getTextStyle()}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: RADIUS.base,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  
  // Sizes
  large: {
    height: LAYOUT.buttonHeight,
    paddingHorizontal: SPACING.xl,
  },
  
  medium: {
    height: 40,
    paddingHorizontal: SPACING.lg,
  },
  
  small: {
    height: 32,
    paddingHorizontal: SPACING.base,
  },
  
  // Variants
  primary: {
    backgroundColor: COLORS.primary,
  },
  
  secondary: {
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  
  accent: {
    backgroundColor: COLORS.accent,
  },
  
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  
  ghost: {
    backgroundColor: 'transparent',
  },
  
  disabled: {
    backgroundColor: COLORS.backgroundTertiary,
    borderColor: COLORS.borderLight,
  },
  
  // Text Styles
  text: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    textAlign: 'center',
  },
  
  primaryText: {
    color: COLORS.textInverse,
  },
  
  secondaryText: {
    color: COLORS.textPrimary,
  },
  
  accentText: {
    color: COLORS.textInverse,
  },
  
  outlineText: {
    color: COLORS.primary,
  },
  
  ghostText: {
    color: COLORS.primary,
  },
  
  largeText: {
    fontSize: TYPOGRAPHY.fontSize.base,
  },
  
  mediumText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  
  smallText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
  },
  
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  iconContainer: {
    marginRight: SPACING.sm,
  },
});

export default UberButton;
