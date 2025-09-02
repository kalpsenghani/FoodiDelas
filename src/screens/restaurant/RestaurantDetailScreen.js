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
  FlatList,
  Alert,
  Linking
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberButton from '../../components/common/UberButton';
import UberHeader from '../../components/common/UberHeader';
import ModernOfferCard from '../../components/offers/ModernOfferCard';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const { width } = Dimensions.get('window');

const RestaurantDetailScreen = ({ navigation, route }) => {
  const { restaurant } = route.params || {};
  const [activeTab, setActiveTab] = useState('offers');
  const [isFollowing, setIsFollowing] = useState(false);
  const scrollViewRef = useRef(null);

  // Mock restaurant data
  const restaurantData = {
    id: '1',
    name: 'Bella Vista Italian',
    cuisine: 'Italian',
    rating: 4.6,
    reviewCount: 234,
    priceRange: '$$',
    distance: '0.8 km',
    estimatedTime: '15-25 min',
    isOpen: true,
    images: [
      'https://via.placeholder.com/400x300/FF6B35/FFFFFF?text=Restaurant+1',
      'https://via.placeholder.com/400x300/276EF1/FFFFFF?text=Restaurant+2',
      'https://via.placeholder.com/400x300/04A96D/FFFFFF?text=Restaurant+3',
    ],
    address: '123 Queen Street West, Toronto, ON M5H 2M9',
    phone: '+1 (416) 555-0123',
    website: 'https://bellavista.com',
    description: 'Authentic Italian cuisine with a modern twist. Our family recipes have been passed down for generations, featuring fresh ingredients and traditional cooking methods.',
    amenities: ['WiFi', 'Parking', 'Takeout', 'Delivery', 'Outdoor Seating'],
    hours: {
      monday: '11:00 AM - 10:00 PM',
      tuesday: '11:00 AM - 10:00 PM',
      wednesday: '11:00 AM - 10:00 PM',
      thursday: '11:00 AM - 11:00 PM',
      friday: '11:00 AM - 11:00 PM',
      saturday: '10:00 AM - 11:00 PM',
      sunday: '10:00 AM - 9:00 PM',
    },
    offers: [
      {
        id: '1',
        title: '20% Off Pasta Dishes',
        description: 'Get 20% off all pasta dishes every Tuesday',
        discount: '20% OFF',
        expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        category: 'Food',
        restaurant: { name: 'Bella Vista Italian', distance: 0.8 }
      },
      {
        id: '2',
        title: 'Buy 1 Get 1 Free Appetizer',
        description: 'Free appetizer with any main course',
        discount: 'BOGO',
        expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        category: 'Food',
        restaurant: { name: 'Bella Vista Italian', distance: 0.8 }
      }
    ],
    reviews: [
      {
        id: '1',
        userName: 'Sarah M.',
        rating: 5,
        comment: 'Amazing food and great service! The pasta was absolutely delicious.',
        date: '2024-01-15',
        userAvatar: 'https://via.placeholder.com/40x40'
      },
      {
        id: '2',
        userName: 'Mike R.',
        rating: 4,
        comment: 'Good atmosphere and tasty food. Slightly pricey but worth it.',
        date: '2024-01-12',
        userAvatar: 'https://via.placeholder.com/40x40'
      }
    ]
  };

  const tabs = [
    { id: 'offers', title: 'Offers', icon: 'gift' },
    { id: 'about', title: 'About', icon: 'information-circle' },
    { id: 'menu', title: 'Menu', icon: 'restaurant' },
    { id: 'reviews', title: 'Reviews', icon: 'star' },
  ];

  const handleCall = () => {
    Linking.openURL(`tel:${restaurantData.phone}`);
  };

  const handleDirections = () => {
    const address = encodeURIComponent(restaurantData.address);
    Linking.openURL(`https://maps.google.com/maps?daddr=${address}`);
  };

  const handleWebsite = () => {
    Linking.openURL(restaurantData.website);
  };

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    Alert.alert(
      isFollowing ? "Unfollowed" : "Following", 
      isFollowing 
        ? "You will no longer receive notifications from this restaurant"
        : "You'll get notified about new offers from this restaurant"
    );
  };

  const renderImageCarousel = () => (
    <View style={styles.imageCarousel}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.imageScrollView}
      >
        {restaurantData.images.map((image, index) => (
          <Image key={index} source={{ uri: image }} style={styles.carouselImage} />
        ))}
      </ScrollView>
      
      <TouchableOpacity style={styles.favoriteButton} onPress={() => {}}>
        <Icon name="heart-outline" size={24} color={COLORS.textInverse} />
      </TouchableOpacity>
    </View>
  );

  const renderRestaurantInfo = () => (
    <View style={styles.restaurantInfo}>
      <View style={styles.nameSection}>
        <Text style={styles.restaurantName}>{restaurantData.name}</Text>
        <Text style={styles.cuisineType}>{restaurantData.cuisine}</Text>
      </View>
      
      <View style={styles.ratingSection}>
        <View style={styles.ratingContainer}>
          <Icon name="star" size={16} color={COLORS.warning} />
          <Text style={styles.rating}>{restaurantData.rating}</Text>
          <Text style={styles.reviewCount}>({restaurantData.reviewCount})</Text>
        </View>
        <Text style={styles.priceRange}>{restaurantData.priceRange}</Text>
      </View>
      
      <View style={styles.locationSection}>
        <Icon name="location" size={14} color={COLORS.textSecondary} />
        <Text style={styles.distance}>{restaurantData.distance}</Text>
        <Text style={styles.bullet}>•</Text>
        <Text style={styles.estimatedTime}>{restaurantData.estimatedTime}</Text>
        <View style={[styles.statusBadge, { backgroundColor: restaurantData.isOpen ? COLORS.success : COLORS.error }]}>
          <Text style={styles.statusText}>{restaurantData.isOpen ? 'Open' : 'Closed'}</Text>
        </View>
      </View>
    </View>
  );

  const renderActionButtons = () => (
    <View style={styles.actionButtons}>
      <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
        <Icon name="call" size={20} color={COLORS.secondary} />
        <Text style={styles.actionButtonText}>Call</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.actionButton} onPress={handleDirections}>
        <Icon name="navigate" size={20} color={COLORS.secondary} />
        <Text style={styles.actionButtonText}>Directions</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.actionButton} onPress={handleWebsite}>
        <Icon name="globe" size={20} color={COLORS.secondary} />
        <Text style={styles.actionButtonText}>Menu</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.actionButton, isFollowing && styles.actionButtonActive]} 
        onPress={handleFollow}
      >
        <Icon name={isFollowing ? "notifications" : "notifications-outline"} size={20} color={isFollowing ? COLORS.accent : COLORS.secondary} />
        <Text style={[styles.actionButtonText, isFollowing && styles.actionButtonTextActive]}>
          {isFollowing ? 'Following' : 'Follow'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderTabNavigation = () => (
    <View style={styles.tabNavigation}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={[styles.tab, activeTab === tab.id && styles.activeTab]}
          onPress={() => setActiveTab(tab.id)}
        >
          <Icon 
            name={tab.icon} 
            size={20} 
            color={activeTab === tab.id ? COLORS.primary : COLORS.textSecondary} 
          />
          <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>
            {tab.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOffersTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.offersHeader}>
        <Text style={styles.offersTitle}>Live Offers ({restaurantData.offers.length})</Text>
      </View>
      
      {restaurantData.offers.map((offer) => (
        <ModernOfferCard
          key={offer.id}
          offer={offer}
          onPress={() => navigation.navigate('OfferDetail', { 
            offer: { ...offer, expiresAt: offer.expiresAt.toISOString() }
          })}
          style={styles.offerCard}
        />
      ))}
      
      {restaurantData.offers.length === 0 && (
        <View style={styles.noOffersContainer}>
          <Icon name="gift-outline" size={48} color={COLORS.textTertiary} />
          <Text style={styles.noOffersTitle}>No current offers</Text>
          <Text style={styles.noOffersSubtitle}>Follow this restaurant to get notified about new deals</Text>
        </View>
      )}
    </View>
  );

  const renderAboutTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>About</Text>
      <Text style={styles.description}>{restaurantData.description}</Text>
      
      <Text style={styles.sectionTitle}>Contact Information</Text>
      <View style={styles.contactInfo}>
        <TouchableOpacity style={styles.contactItem} onPress={handleCall}>
          <Icon name="call" size={20} color={COLORS.secondary} />
          <Text style={styles.contactText}>{restaurantData.phone}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.contactItem} onPress={handleWebsite}>
          <Icon name="globe" size={20} color={COLORS.secondary} />
          <Text style={styles.contactText}>Visit Website</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.contactItem} onPress={handleDirections}>
          <Icon name="location" size={20} color={COLORS.secondary} />
          <Text style={styles.contactText}>{restaurantData.address}</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.sectionTitle}>Hours</Text>
      <View style={styles.hoursContainer}>
        {Object.entries(restaurantData.hours).map(([day, hours]) => (
          <View key={day} style={styles.hoursRow}>
            <Text style={styles.dayText}>{day.charAt(0).toUpperCase() + day.slice(1)}</Text>
            <Text style={styles.hoursText}>{hours}</Text>
          </View>
        ))}
      </View>
      
      <Text style={styles.sectionTitle}>Amenities</Text>
      <View style={styles.amenitiesContainer}>
        {restaurantData.amenities.map((amenity, index) => (
          <View key={index} style={styles.amenityChip}>
            <Text style={styles.amenityText}>{amenity}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderMenuTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.comingSoonContainer}>
        <Icon name="restaurant" size={64} color={COLORS.textTertiary} />
        <Text style={styles.comingSoonTitle}>Menu Coming Soon</Text>
        <Text style={styles.comingSoonSubtitle}>
          We're working with the restaurant to bring you their full menu
        </Text>
        <UberButton
          title="Visit Website"
          variant="secondary"
          onPress={handleWebsite}
          style={styles.websiteButton}
        />
      </View>
    </View>
  );

  const renderReviewsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.reviewsHeader}>
        <Text style={styles.reviewsTitle}>Reviews & Ratings</Text>
        <View style={styles.ratingOverview}>
          <Text style={styles.overallRating}>{restaurantData.rating}</Text>
          <View style={styles.ratingStars}>
            {[1,2,3,4,5].map((star) => (
              <Icon 
                key={star} 
                name="star" 
                size={16} 
                color={star <= Math.floor(restaurantData.rating) ? COLORS.warning : COLORS.border} 
              />
            ))}
          </View>
          <Text style={styles.reviewCountText}>{restaurantData.reviewCount} reviews</Text>
        </View>
      </View>
      
      {restaurantData.reviews.map((review) => (
        <View key={review.id} style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <Image source={{ uri: review.userAvatar }} style={styles.reviewAvatar} />
            <View style={styles.reviewInfo}>
              <Text style={styles.reviewerName}>{review.userName}</Text>
              <Text style={styles.reviewDate}>{review.date}</Text>
            </View>
            <View style={styles.reviewRating}>
              {[1,2,3,4,5].map((star) => (
                <Icon 
                  key={star} 
                  name="star" 
                  size={12} 
                  color={star <= review.rating ? COLORS.warning : COLORS.border} 
                />
              ))}
            </View>
          </View>
          <Text style={styles.reviewComment}>{review.comment}</Text>
        </View>
      ))}
      
      <UberButton
        title="Write a Review"
        variant="secondary"
        onPress={() => Alert.alert("Coming Soon", "Review feature will be available soon")}
        style={styles.writeReviewButton}
      />
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'offers':
        return renderOffersTab();
      case 'about':
        return renderAboutTab();
      case 'menu':
        return renderMenuTab();
      case 'reviews':
        return renderReviewsTab();
      default:
        return renderOffersTab();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <UberHeader
        title=""
        onLeftPress={() => navigation.goBack()}
        rightIcon={<Icon name="share-outline" size={24} color={COLORS.textPrimary} />}
        onRightPress={() => Alert.alert("Share", "Share restaurant feature coming soon")}
        style={styles.header}
      />

      <ScrollView ref={scrollViewRef} style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderImageCarousel()}
        {renderRestaurantInfo()}
        {renderActionButtons()}
        {renderTabNavigation()}
        {renderTabContent()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  header: {
    backgroundColor: 'transparent',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  
  scrollView: {
    flex: 1,
  },
  
  imageCarousel: {
    height: 250,
    position: 'relative',
  },
  
  imageScrollView: {
    height: 250,
  },
  
  carouselImage: {
    width: width,
    height: 250,
    resizeMode: 'cover',
  },
  
  favoriteButton: {
    position: 'absolute',
    top: 60,
    right: SPACING.base,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  restaurantInfo: {
    padding: SPACING.base,
    backgroundColor: COLORS.background,
  },
  
  nameSection: {
    marginBottom: SPACING.sm,
  },
  
  restaurantName: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  cuisineType: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
  },
  
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  rating: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginLeft: SPACING.xs,
  },
  
  reviewCount: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  priceRange: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
  },
  
  locationSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  distance: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  bullet: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.sm,
  },
  
  estimatedTime: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginLeft: SPACING.sm,
  },
  
  statusText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textInverse,
  },
  
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  actionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  
  actionButtonActive: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: RADIUS.base,
  },
  
  actionButtonText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  actionButtonTextActive: {
    color: COLORS.accent,
  },
  
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  
  tabText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  activeTabText: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  
  tabContent: {
    backgroundColor: COLORS.backgroundSecondary,
    minHeight: 400,
  },
  
  // Offers Tab
  offersHeader: {
    padding: SPACING.base,
    backgroundColor: COLORS.background,
  },
  
  offersTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
  },
  
  offerCard: {
    marginHorizontal: SPACING.base,
    marginBottom: SPACING.base,
  },
  
  noOffersContainer: {
    alignItems: 'center',
    paddingVertical: SPACING['4xl'],
    paddingHorizontal: SPACING.xl,
  },
  
  noOffersTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textSecondary,
    marginTop: SPACING.base,
    marginBottom: SPACING.sm,
  },
  
  noOffersSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
  
  // About Tab
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
    marginBottom: SPACING.base,
    paddingHorizontal: SPACING.base,
  },
  
  description: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.base,
  },
  
  contactInfo: {
    paddingHorizontal: SPACING.base,
  },
  
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  contactText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textPrimary,
    marginLeft: SPACING.md,
    flex: 1,
  },
  
  hoursContainer: {
    paddingHorizontal: SPACING.base,
  },
  
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  dayText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textPrimary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    textTransform: 'capitalize',
  },
  
  hoursText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
  },
  
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.base,
  },
  
  amenityChip: {
    backgroundColor: COLORS.backgroundSecondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  
  amenityText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  // Menu Tab
  comingSoonContainer: {
    alignItems: 'center',
    paddingVertical: SPACING['4xl'],
    paddingHorizontal: SPACING.xl,
  },
  
  comingSoonTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textSecondary,
    marginTop: SPACING.base,
    marginBottom: SPACING.sm,
  },
  
  comingSoonSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  
  websiteButton: {
    minWidth: 150,
  },
  
  // Reviews Tab
  reviewsHeader: {
    padding: SPACING.base,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  reviewsTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.base,
  },
  
  ratingOverview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  overallRating: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginRight: SPACING.md,
  },
  
  ratingStars: {
    flexDirection: 'row',
    marginRight: SPACING.md,
  },
  
  reviewCountText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  reviewCard: {
    backgroundColor: COLORS.background,
    margin: SPACING.base,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
    ...SHADOWS.base,
  },
  
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.md,
  },
  
  reviewInfo: {
    flex: 1,
  },
  
  reviewerName: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
  },
  
  reviewDate: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  reviewRating: {
    flexDirection: 'row',
  },
  
  reviewComment: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
  },
  
  writeReviewButton: {
    margin: SPACING.base,
  },
});

export default RestaurantDetailScreen;
