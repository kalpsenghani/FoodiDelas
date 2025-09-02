import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  StatusBar,
  SafeAreaView 
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, TYPOGRAPHY, SPACING, LAYOUT } from '../../constants/theme';

const UberHeader = ({ 
  title,
  subtitle,
  leftIcon = 'arrow-back',
  rightIcon,
  onLeftPress,
  onRightPress,
  backgroundColor = COLORS.background,
  textColor = COLORS.textPrimary,
  showBackButton = true,
  style = {},
}) => {
  return (
    <>
      <StatusBar 
        backgroundColor={backgroundColor} 
        barStyle={backgroundColor === COLORS.background ? 'dark-content' : 'light-content'} 
      />
      <SafeAreaView style={[{ backgroundColor }, style]}>
        <View style={[styles.container, { backgroundColor }]}>
          <View style={styles.leftSection}>
            {showBackButton && (
              <TouchableOpacity 
                style={styles.iconButton} 
                onPress={onLeftPress}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon name={leftIcon} size={24} color={textColor} />
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.centerSection}>
            {title && (
              <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text style={[styles.subtitle, { color: textColor }]} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>
          
          <View style={styles.rightSection}>
            {rightIcon && (
              <TouchableOpacity 
                style={styles.iconButton} 
                onPress={onRightPress}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                {rightIcon}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    height: LAYOUT.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  
  leftSection: {
    width: 40,
    alignItems: 'flex-start',
  },
  
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  rightSection: {
    width: 40,
    alignItems: 'flex-end',
  },
  
  iconButton: {
    padding: SPACING.sm,
    marginLeft: -SPACING.sm,
    marginRight: -SPACING.sm,
  },
  
  title: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.normal,
    textAlign: 'center',
    marginTop: 2,
  },
});

export default UberHeader;
