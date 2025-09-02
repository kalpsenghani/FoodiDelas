import React, { useState } from 'react';
import { 
  View, 
  TextInput, 
  Text, 
  StyleSheet, 
  TouchableOpacity 
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, LAYOUT } from '../../constants/theme';

const UberInput = ({ 
  label,
  placeholder,
  value,
  onChangeText,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  leftIcon,
  rightIcon,
  onRightIconPress,
  style = {},
  inputStyle = {},
  disabled = false,
  multiline = false,
  numberOfLines = 1,
  ...props 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);

  const getContainerStyle = () => {
    const baseStyle = styles.container;
    const focusedStyle = isFocused ? styles.containerFocused : {};
    const errorStyle = error ? styles.containerError : {};
    const disabledStyle = disabled ? styles.containerDisabled : {};
    
    return [baseStyle, focusedStyle, errorStyle, disabledStyle, style];
  };

  const handleTogglePassword = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const renderRightIcon = () => {
    if (secureTextEntry) {
      return (
        <TouchableOpacity 
          onPress={handleTogglePassword}
          style={styles.iconButton}
        >
          <Icon 
            name={isPasswordVisible ? 'eye-outline' : 'eye-off-outline'} 
            size={20} 
            color={COLORS.textSecondary} 
          />
        </TouchableOpacity>
      );
    }
    
    if (rightIcon) {
      return (
        <TouchableOpacity 
          onPress={onRightIconPress}
          style={styles.iconButton}
        >
          {rightIcon}
        </TouchableOpacity>
      );
    }
    
    return null;
  };

  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={getContainerStyle()}>
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            {leftIcon}
          </View>
        )}
        
        <TextInput
          style={[styles.input, inputStyle]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textTertiary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          editable={!disabled}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? 'top' : 'center'}
          {...props}
        />
        
        {renderRightIcon()}
      </View>
      
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.base,
  },
  
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: RADIUS.base,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: SPACING.base,
    minHeight: LAYOUT.inputHeight,
  },
  
  containerFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.background,
  },
  
  containerError: {
    borderColor: COLORS.error,
  },
  
  containerDisabled: {
    backgroundColor: COLORS.backgroundTertiary,
    opacity: 0.6,
  },
  
  input: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.md,
  },
  
  leftIconContainer: {
    marginRight: SPACING.md,
  },
  
  iconButton: {
    padding: SPACING.sm,
    marginLeft: SPACING.sm,
  },
  
  errorText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.error,
    marginTop: SPACING.xs,
    marginLeft: SPACING.xs,
  },
});

export default UberInput;
