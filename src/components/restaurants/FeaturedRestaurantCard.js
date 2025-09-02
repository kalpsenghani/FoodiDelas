import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  StyleSheet, 
  Dimensions,
  ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { getRandomFoodImage, DEFAULT_IMAGES } from '../../utils/foodImages';

const { width } = Dimensions.get('window');

const FeaturedRestaurantCard = ({ restaurant, onPress, style }) => {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const {
    name,
    image,
    cuisine,
    rating,
    reviewCount,
    distance,
    deliveryTime,
    minOrder,
    isOpen,
    featuredDishes = []
  } = restaurant;

  // Get fallback image based on cuisine
  const getFallbackImage = () => {
    if (cuisine && DEFAULT_IMAGES[cuisine.toLowerCase()]) {
      return DEFAULT_IMAGES[cuisine.toLowerCase()];
    }
    return DEFAULT_IMAGES.restaurant;
  };

  // Generate featured dishes if not provided
  const getFeaturedDishes = () => {
    if (featuredDishes.length > 0) return featuredDishes;
    
    const cuisines = ['pizza', 'asian', 'burger', 'healthy', 'dessert'];
    const randomCuisine = cuisines[Math.floor(Math.random() * cuisines.length)];
    
    return [
      {
        name: 'Signature Dish',
        image: getRandomFoodImage(randomCuisine),
        price: '$12.99'
      },
      {
        name: 'Chef Special',
        image: getRandomFoodImage(randomCuisine),
        price: '$15.99'
      }
    ];
  };

  const dishes = getFeaturedDishes();

  return (
    <TouchableOpacity 
      style={[styles.container, style]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Main Restaurant Image */}
      <View style={styles.mainImageContainer}>
        <Image 
          source={{ 
            uri: imageError ? getFallbackImage() : (image || getFallbackImage())
          }} 
          style={styles.mainImage}
          resizeMode="cover"
          onLoadStart={() => setImageLoading(true)}
          onLoadEnd={() => setImageLoading(false)}
          onError={() => {
            setImageError(true);
            setImageLoading(false);
          }}
        />
        
        {/* Loading Indicator */}
        {imageLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={COLORS.accent} />
          </View>
        )}
        
        {/* Status Badge */}
        <View style={[styles.statusBadge, { 
          backgroundColor: isOpen ? COLORS.success : COLORS.error 
        }]}>
          <Text style={styles.statusText}>
            {isOpen ? 'OPEN' : 'CLOSED'}
          </Text>
        </View>
        
        {/* Rating Badge */}
        <View style={styles.ratingBadge}>
          <Icon name="star" size={12} color="#FFD700" />
          <Text style={styles.ratingText}>{rating}</Text>
        </View>
        
        {/* Favorite Button */}
        <TouchableOpacity style={styles.favoriteButton}>
          <Icon name="heart-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Restaurant Info */}
      <View style={styles.infoContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.restaurantName} numberOfLines={1}>{name}</Text>
          <View style={styles.deliveryInfo}>
            <Icon name="time-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.deliveryText}>{deliveryTime} min</Text>
          </View>
        </View>
        
        <View style={styles.cuisineRow}>
          <Icon name="restaurant-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.cuisineText}>{cuisine}</Text>
          <View style={styles.dot} />
          <Icon name="location-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.distanceText}>{distance}km</Text>
        </View>
        
        <View style={styles.reviewRow}>
          <Text style={styles.reviewText}>
            {reviewCount} reviews
          </Text>
          <Text style={styles.minOrderText}>
            Min. order ${minOrder}
          </Text>
        </View>
      </View>

      {/* Featured Dishes */}
      <View style={styles.dishesContainer}>
        <Text style={styles.dishesTitle}>Featured Dishes</Text>
        <View style={styles.dishesRow}>
          {dishes.map((dish, index) => (
            <View key={index} style={styles.dishCard}>
              <Image 
                source={{ uri: dish.image }} 
                style={styles.dishImage}
                resizeMode="cover"
              />
              <View style={styles.dishInfo}>
                <Text style={styles.dishName} numberOfLines={1}>
                  {dish.name}
                </Text>
                <Text style={styles.dishPrice}>{dish.price}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
    overflow: 'hidden',
    ...SHADOWS.large,
  },
  
  mainImageContainer: {
    position: 'relative',
    height: 200,
  },
  
  mainImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
  },
  
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  statusBadge: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  
  statusText: {
    color: COLORS.textInverse,
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
  },
  
  ratingBadge: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  
  ratingText: {
    color: COLORS.textInverse,
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    marginLeft: SPACING.xs,
  },
  
  favoriteButton: {
    position: 'absolute',
    bottom: SPACING.md,
    right: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  infoContainer: {
    padding: SPACING.base,
  },
  
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  
  restaurantName: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: SPACING.sm,
  },
  
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  deliveryText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  cuisineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  
  cuisineText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.textSecondary,
    marginHorizontal: SPACING.sm,
  },
  
  distanceText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  reviewText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
  },
  
  minOrderText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.accent,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  
  dishesContainer: {
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.base,
  },
  
  dishesTitle: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  
  dishesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  dishCard: {
    width: (width - SPACING.base * 4) / 2,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  
  dishImage: {
    width: '100%',
    height: 80,
    borderTopLeftRadius: RADIUS.sm,
    borderTopRightRadius: RADIUS.sm,
  },
  
  dishInfo: {
    padding: SPACING.sm,
  },
  
  dishName: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  dishPrice: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.accent,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
  },
});

export default FeaturedRestaurantCard;
