import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
  Alert,
  Share,
  Animated
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberButton from '../../components/common/UberButton';
import UberHeader from '../../components/common/UberHeader';
import CountdownTimer from '../../components/common/CountdownTimer';
import ModernOfferCard from '../../components/offers/ModernOfferCard';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

const OfferDetailScreen = ({ navigation, route }) => {
  const { offer } = route.params || {};
  const [isFavorited, setIsFavorited] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  // Convert serialized date back to Date object
  const offerData = offer ? {
    ...offer,
    expiresAt: new Date(offer.expiresAt)
  } : null;

  // Mock related offers
  const relatedOffers = [
    {
      id: '2',
      title: 'Happy Hour Special',
      description: '30% off all drinks from 4-6 PM',
      restaurant: {
        name: 'Sunset Bar',
        image: 'https://via.placeholder.com/400x200',
        distance: 1.2,
      },
      discount: '30% OFF',
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
      category: 'Drinks',
    },
    {
      id: '3',
      title: 'Weekend Brunch Deal',
      description: 'Buy any brunch dish and get a free mimosa',
      restaurant: {
        name: 'Morning Glory Cafe',
        image: 'https://via.placeholder.com/400x200',
        distance: 0.6,
      },
      discount: 'FREE DRINK',
      expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      category: 'Food',
    },
  ];

  const handleClaimOffer = () => {
    navigation.navigate('ClaimConfirmation', { offer: offerData });
  };

  const handleSaveOffer = () => {
    setIsFavorited(!isFavorited);
    Alert.alert(
      isFavorited ? "Removed from Saved" : "Saved!",
      isFavorited 
        ? "This offer has been removed from your saved offers"
        : "This offer has been saved to your favorites"
    );
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this amazing deal: ${offerData.title} at ${offerData.restaurant.name}! Download FoodiDeals to claim it.`,
        title: 'Amazing Food Deal!',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleViewRestaurant = () => {
    navigation.navigate('RestaurantProfile', { restaurant: offerData.restaurant });
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const renderOfferHero = () => (
    <View style={styles.heroSection}>
      <Image 
        source={{ uri: offerData.restaurant.image || 'https://via.placeholder.com/400x300' }} 
        style={styles.heroImage}
      />
      
      {/* Gradient Overlay */}
      <View style={styles.heroOverlay} />
      
      {/* Discount Badge */}
      <View style={styles.heroDiscountBadge}>
        <Text style={styles.heroDiscountText}>{offerData.discount}</Text>
      </View>
      
      {/* Favorite Button */}
      <TouchableOpacity style={styles.heroFavoriteButton} onPress={handleSaveOffer}>
        <Icon 
          name={isFavorited ? "heart" : "heart-outline"} 
          size={24} 
          color={isFavorited ? COLORS.error : COLORS.textInverse} 
        />
      </TouchableOpacity>
      
      {/* Restaurant Info Overlay */}
      <View style={styles.heroContent}>
        <Text style={styles.heroRestaurantName}>{offerData.restaurant.name}</Text>
        <View style={styles.heroDistanceContainer}>
          <Icon name="location" size={14} color={COLORS.textInverse} />
          <Text style={styles.heroDistance}>{offerData.restaurant.distance}km away</Text>
        </View>
      </View>
    </View>
  );

  const renderOfferInfo = () => (
    <View style={styles.offerInfoSection}>
      <Text style={styles.offerTitle}>{offerData.title}</Text>
      <Text style={styles.offerDescription}>{offerData.description}</Text>
      
      {/* Pricing Info */}
      <View style={styles.pricingContainer}>
        <View style={styles.pricingItem}>
          <Text style={styles.pricingLabel}>Original Price</Text>
          <Text style={styles.originalPrice}>$25.99</Text>
        </View>
        <Icon name="arrow-forward" size={20} color={COLORS.textSecondary} />
        <View style={styles.pricingItem}>
          <Text style={styles.pricingLabel}>Your Price</Text>
          <Text style={styles.discountedPrice}>$20.79</Text>
        </View>
      </View>
      
      {/* Countdown Timer */}
      <View style={styles.timerContainer}>
        <Icon name="time" size={20} color={COLORS.error} />
        <CountdownTimer expiresAt={offerData.expiresAt} />
      </View>
      
      {/* Quantity Available */}
      <View style={styles.quantityContainer}>
        <Icon name="people" size={16} color={COLORS.textSecondary} />
        <Text style={styles.quantityText}>156 people have claimed this offer</Text>
      </View>
    </View>
  );

  const renderTermsAndConditions = () => (
    <View style={styles.termsSection}>
      <TouchableOpacity 
        style={styles.termsHeader}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <Text style={styles.termsTitle}>Terms & Conditions</Text>
        <Icon 
          name={isExpanded ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={COLORS.textSecondary} 
        />
      </TouchableOpacity>
      
      {isExpanded && (
        <View style={styles.termsContent}>
          <Text style={styles.termsText}>
            • Valid for dine-in only{'\n'}
            • Cannot be combined with other offers{'\n'}
            • Valid Monday to Thursday only{'\n'}
            • Maximum one offer per table{'\n'}
            • Must present offer code before ordering{'\n'}
            • Offer expires at 11:59 PM on the specified date{'\n'}
            • No cash value, non-transferable
          </Text>
        </View>
      )}
    </View>
  );

  const renderRestaurantQuickInfo = () => (
    <TouchableOpacity style={styles.restaurantQuickInfo} onPress={handleViewRestaurant}>
      <Image 
        source={{ uri: offerData.restaurant.image }} 
        style={styles.restaurantQuickImage}
      />
      <View style={styles.restaurantQuickContent}>
        <Text style={styles.restaurantQuickName}>{offerData.restaurant.name}</Text>
        <View style={styles.restaurantQuickDetails}>
          <Icon name="star" size={14} color={COLORS.warning} />
          <Text style={styles.restaurantQuickRating}>4.6 (234 reviews)</Text>
          <Text style={styles.restaurantQuickBullet}>•</Text>
          <Text style={styles.restaurantQuickDistance}>{offerData.restaurant.distance}km</Text>
        </View>
        <Text style={styles.restaurantQuickCuisine}>Italian • $$ • Open until 10 PM</Text>
      </View>
      <Icon name="chevron-forward" size={20} color={COLORS.textSecondary} />
    </TouchableOpacity>
  );

  const renderRelatedOffers = () => (
    <View style={styles.relatedSection}>
      <Text style={styles.relatedTitle}>More from {offerData.restaurant.name}</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.relatedScrollContent}
      >
        {relatedOffers.map((relatedOffer) => (
          <View key={relatedOffer.id} style={styles.relatedOfferContainer}>
            <ModernOfferCard
              offer={relatedOffer}
              onPress={() => navigation.push('OfferDetail', { 
                offer: { ...relatedOffer, expiresAt: relatedOffer.expiresAt.toISOString() }
              })}
              style={styles.relatedOfferCard}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );

  const renderActionSection = () => (
    <View style={styles.actionSection}>
      <UberButton
        title="Claim This Offer"
        onPress={handleClaimOffer}
        style={styles.claimButton}
        icon={<Icon name="gift" size={20} color={COLORS.textInverse} />}
      />
      
      <View style={styles.secondaryActions}>
        <UberButton
          title={isFavorited ? "Saved" : "Save for Later"}
          variant="secondary"
          onPress={handleSaveOffer}
          style={styles.saveButton}
          icon={
            <Icon 
              name={isFavorited ? "heart" : "heart-outline"} 
              size={20} 
              color={isFavorited ? COLORS.error : COLORS.textPrimary} 
            />
          }
        />
        
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Icon name="share-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!offerData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Offer not found</Text>
          <UberButton
            title="Go Back"
            onPress={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="light-content" />
      
      {/* Animated Header */}
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <UberHeader
          title={offerData.title}
          onLeftPress={() => navigation.goBack()}
          rightIcon={<Icon name="share-outline" size={24} color={COLORS.textPrimary} />}
          onRightPress={handleShare}
          backgroundColor={COLORS.background}
        />
      </Animated.View>

      {/* Transparent Header Overlay */}
      <View style={styles.transparentHeader}>
        <TouchableOpacity 
          style={styles.transparentHeaderButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color={COLORS.textInverse} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.transparentHeaderButton}
          onPress={handleShare}
        >
          <Icon name="share-outline" size={24} color={COLORS.textInverse} />
        </TouchableOpacity>
      </View>

      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {renderOfferHero()}
        {renderOfferInfo()}
        {renderTermsAndConditions()}
        {renderRestaurantQuickInfo()}
        {renderRelatedOffers()}
        
        {/* Extra padding for action section */}
        <View style={{ height: 120 }} />
      </Animated.ScrollView>

      {renderActionSection()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: COLORS.background,
  },
  
  transparentHeader: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    zIndex: 99,
  },
  
  transparentHeaderButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  scrollView: {
    flex: 1,
  },
  
  heroSection: {
    height: 300,
    position: 'relative',
  },
  
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  
  heroDiscountBadge: {
    position: 'absolute',
    top: 70,
    left: SPACING.base,
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  },
  
  heroDiscountText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textInverse,
  },
  
  heroFavoriteButton: {
    position: 'absolute',
    top: 70,
    right: SPACING.base,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  heroContent: {
    position: 'absolute',
    bottom: SPACING.lg,
    left: SPACING.base,
    right: SPACING.base,
  },
  
  heroRestaurantName: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textInverse,
    marginBottom: SPACING.sm,
  },
  
  heroDistanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  heroDistance: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textInverse,
    marginLeft: SPACING.xs,
  },
  
  offerInfoSection: {
    backgroundColor: COLORS.background,
    padding: SPACING.base,
  },
  
  offerTitle: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  
  offerDescription: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
    marginBottom: SPACING.lg,
  },
  
  pricingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
  },
  
  pricingItem: {
    alignItems: 'center',
    flex: 1,
  },
  
  pricingLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  
  originalPrice: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
  },
  
  discountedPrice: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.success,
  },
  
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
  },
  
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  quantityText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  
  termsSection: {
    backgroundColor: COLORS.background,
    margin: SPACING.base,
    borderRadius: RADIUS.md,
    ...SHADOWS.base,
  },
  
  termsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.base,
  },
  
  termsTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
  },
  
  termsContent: {
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.base,
  },
  
  termsText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.sm,
  },
  
  restaurantQuickInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    margin: SPACING.base,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
    ...SHADOWS.base,
  },
  
  restaurantQuickImage: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    marginRight: SPACING.base,
  },
  
  restaurantQuickContent: {
    flex: 1,
  },
  
  restaurantQuickName: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  restaurantQuickDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  
  restaurantQuickRating: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  restaurantQuickBullet: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.sm,
  },
  
  restaurantQuickDistance: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  restaurantQuickCuisine: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textTertiary,
  },
  
  relatedSection: {
    marginTop: SPACING.base,
  },
  
  relatedTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.base,
  },
  
  relatedScrollContent: {
    paddingLeft: SPACING.base,
  },
  
  relatedOfferContainer: {
    width: width * 0.8,
    marginRight: SPACING.base,
  },
  
  relatedOfferCard: {
    // Card styles
  },
  
  actionSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.background,
    padding: SPACING.base,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.lg,
  },
  
  claimButton: {
    marginBottom: SPACING.base,
  },
  
  secondaryActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  saveButton: {
    flex: 1,
    marginRight: SPACING.base,
  },
  
  shareButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  
  errorText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
});

export default OfferDetailScreen;
