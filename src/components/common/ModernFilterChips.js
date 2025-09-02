import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet 
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../../constants/theme';

const ModernFilterChips = ({ 
  filters, 
  selectedFilter, 
  onFilterSelect, 
  style 
}) => {
  return (
    <View style={[styles.container, style]}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filters.map((filter, index) => {
          const isSelected = filter === selectedFilter;
          
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.chip,
                isSelected && styles.selectedChip,
                index === 0 && styles.firstChip,
                index === filters.length - 1 && styles.lastChip,
              ]}
              onPress={() => onFilterSelect(filter)}
              activeOpacity={0.7}
            >
              <Text style={[
                styles.chipText,
                isSelected && styles.selectedChipText
              ]}>
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: SPACING.md,
  },
  
  scrollContent: {
    paddingHorizontal: SPACING.base,
  },
  
  chip: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginRight: SPACING.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  
  selectedChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  
  firstChip: {
    marginLeft: 0,
  },
  
  lastChip: {
    marginRight: SPACING.base,
  },
  
  chipText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textSecondary,
  },
  
  selectedChipText: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
});

export default ModernFilterChips;
