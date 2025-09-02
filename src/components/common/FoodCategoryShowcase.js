import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  StyleSheet, 
  Dimensions,
  ScrollView
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { getFoodImage } from '../../utils/foodImages';

const { width } = Dimensions.get('window');

const FoodCategoryShowcase = ({ onCategoryPress }) => {
  const categories = [
    {
      id: 'pizza',
      name: 'Pizza',
      icon: 'pizza-outline',
      image: getFoodImage('pizza', 0),
      color: '#FF6B35',
      count: '24 offers'
    },
    {
      id: 'coffee',
      name: 'Coffee',
      icon: 'cafe-outline',
      image: getFoodImage('coffee', 0),
      color: '#8B4513',
      count: '18 offers'
    },
    {
      id: 'healthy',
      name: 'Healthy',
      icon: 'leaf-outline',
      image: getFoodImage('healthy', 0),
      color: '#4CAF50',
      count: '32 offers'
    },
    {
      id: 'burger',
      name: 'Burgers',
      icon: 'restaurant-outline',
      image: getFoodImage('burger', 0),
      color: '#FF9800',
      count: '15 offers'
    },
    {
      id: 'asian',
      name: 'Asian',
      icon: 'restaurant-outline',
      image: getFoodImage('asian', 0),
      color: '#E91E63',
      count: '28 offers'
    },
    {
      id: 'dessert',
      name: 'Desserts',
      icon: 'ice-cream-outline',
      image: getFoodImage('dessert', 0),
      color: '#9C27B0',
      count: '21 offers'
    },
    {
      id: 'seafood',
      name: 'Seafood',
      icon: 'fish-outline',
      image: getFoodImage('seafood', 0),
      color: '#2196F3',
      count: '12 offers'
    },
    {
      id: 'drinks',
      name: 'Drinks',
      icon: 'wine-outline',
      image: getFoodImage('drinks', 0),
      color: '#FF5722',
      count: '19 offers'
    }
  ];

  const handleCategoryPress = (category) => {
    if (onCategoryPress) {
      onCategoryPress(category);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Food Categories</Text>
      <Text style={styles.subtitle}>Explore delicious deals by category</Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {categories.map((category, index) => (
          <TouchableOpacity
            key={category.id}
            style={styles.categoryCard}
            onPress={() => handleCategoryPress(category)}
            activeOpacity={0.8}
          >
            {/* Background Image */}
            <Image 
              source={{ uri: category.image }} 
              style={styles.categoryImage}
              resizeMode="cover"
            />
            
            {/* Overlay */}
            <View style={[styles.overlay, { backgroundColor: `${category.color}80` }]} />
            
            {/* Content */}
            <View style={styles.categoryContent}>
              <View style={[styles.iconContainer, { backgroundColor: category.color }]}>
                <Icon name={category.icon} size={24} color="#fff" />
              </View>
              
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.offerCount}>{category.count}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.lg,
  },
  
  title: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    paddingHorizontal: SPACING.base,
  },
  
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.base,
  },
  
  scrollContainer: {
    paddingHorizontal: SPACING.base,
  },
  
  categoryCard: {
    width: 120,
    height: 160,
    marginRight: SPACING.md,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.base,
  },
  
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  
  categoryContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.sm,
  },
  
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    ...SHADOWS.base,
  },
  
  categoryName: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textInverse,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  
  offerCount: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textInverse,
    opacity: 0.9,
    textAlign: 'center',
  },
});

export default FoodCategoryShowcase;
