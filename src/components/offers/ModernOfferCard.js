import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  StyleSheet,
  ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import CountdownTimer from '../common/CountdownTimer';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { DEFAULT_IMAGES } from '../../utils/foodImages';

const ModernOfferCard = ({ offer, onPress, style }) => {
  const { restaurant, title, description, discount, expiresAt } = offer;
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  
  // Ensure expiresAt is a Date object
  const expiryDate = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
  
  // Get fallback image based on category or use default
  const getFallbackImage = () => {
    if (offer.category && DEFAULT_IMAGES[offer.category]) {
      return DEFAULT_IMAGES[offer.category];
    }
    return DEFAULT_IMAGES.food;
  };

  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.9}>
      {/* Image Section */}
      <View style={styles.imageContainer}>
        <Image 
          source={{ 
            uri: imageError ? getFallbackImage() : (restaurant.image || getFallbackImage())
          }} 
          style={styles.image}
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
        
        {/* Gradient Overlay */}
        <View style={styles.gradientOverlay} />
        
        {/* Discount Badge */}
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>{discount}</Text>
        </View>
        
        {/* Favorite Button */}
        <TouchableOpacity style={styles.favoriteButton} onPress={(e) => e.stopPropagation()}>
          <Icon name="heart-outline" size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        
        {/* Restaurant Info Overlay */}
        <View style={styles.overlayContent}>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <View style={styles.distanceRow}>
            <Icon name="location" size={12} color={COLORS.textInverse} />
            <Text style={styles.distance}>{restaurant.distance}km away</Text>
          </View>
        </View>
      </View>
      
      {/* Content Section */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.description} numberOfLines={2}>{description}</Text>
        
        <View style={styles.footer}>
          <CountdownTimer expiresAt={expiryDate} compact />
          <TouchableOpacity 
            style={styles.claimButton}
            onPress={(e) => {
              e.stopPropagation();
              onPress();
            }}
          >
            <Text style={styles.claimButtonText}>Claim</Text>
            <Icon name="arrow-forward" size={14} color={COLORS.textInverse} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
    overflow: 'hidden',
    ...SHADOWS.base,
  },
  
  imageContainer: {
    position: 'relative',
    height: 160,
  },
  
  image: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: RADIUS.md,
    borderTopRightRadius: RADIUS.md,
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
  
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  
  discountBadge: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  
  discountText: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  
  favoriteButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.3)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  overlayContent: {
    position: 'absolute',
    bottom: SPACING.md,
    left: SPACING.md,
    right: SPACING.md,
  },
  
  restaurantName: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textInverse,
    marginBottom: SPACING.xs,
  },
  
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  distance: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textInverse,
    marginLeft: SPACING.xs,
    opacity: 0.9,
  },
  
  content: {
    padding: SPACING.base,
  },
  
  title: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    lineHeight: TYPOGRAPHY.lineHeight.tight * TYPOGRAPHY.fontSize.lg,
  },
  
  description: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.normal * TYPOGRAPHY.fontSize.sm,
    marginBottom: SPACING.base,
  },
  
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  claimButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  
  claimButtonText: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginRight: SPACING.xs,
  },
});

export default ModernOfferCard;
