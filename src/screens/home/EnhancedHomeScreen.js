import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  RefreshControl, 
  Alert,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Image,
  Dimensions,
  Animated
} from 'react-native';
import * as Location from 'expo-location';
import Icon from 'react-native-vector-icons/Ionicons';
import ModernOfferCard from '../../components/offers/ModernOfferCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import FoodCategoryShowcase from '../../components/common/FoodCategoryShowcase';
import FeaturedRestaurantCard from '../../components/restaurants/FeaturedRestaurantCard';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';
import { getRandomFoodImage, getBannerImage, DEFAULT_IMAGES } from '../../utils/foodImages';

const { width } = Dimensions.get('window');

const EnhancedHomeScreen = ({ navigation }) => {
  const [offers, setOffers] = useState([]);
  const [endingSoonOffers, setEndingSoonOffers] = useState([]);
  const [nearbyOffers, setNearbyOffers] = useState([]);
  const [popularOffers, setPopularOffers] = useState([]);
  const [featuredRestaurants, setFeaturedRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [location, setLocation] = useState({ name: 'Downtown Toronto' });
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [userPoints, setUserPoints] = useState(1250);
  const scrollY = useRef(new Animated.Value(0)).current;

  const banners = [
    {
      id: 1,
      title: 'Weekend Special',
      subtitle: '50% off at premium restaurants',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=400&fit=crop&crop=center',
      backgroundColor: 'rgba(255, 107, 53, 0.3)', // Much more transparent
    },
    {
      id: 2,
      title: 'New Restaurant Alert',
      subtitle: 'Try Bella Vista - Now on FoodiDeals',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=400&fit=crop&crop=center',
      backgroundColor: 'rgba(39, 110, 241, 0.3)', // Much more transparent
    },
    {
      id: 3,
      title: 'Summer Drinks',
      subtitle: 'Cool down with icy deals',
      image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&h=400&fit=crop&crop=center',
      backgroundColor: 'rgba(4, 169, 109, 0.3)', // Much more transparent
    },
  ];

  const quickActions = [
    { id: 'nearme', title: 'Near Me', icon: 'location', color: COLORS.secondary },
    { id: 'ending', title: 'Ending Soon', icon: 'time', color: COLORS.error },
    { id: 'rated', title: 'Top Rated', icon: 'star', color: COLORS.warning },
    { id: 'new', title: 'New Offers', icon: 'sparkles', color: COLORS.success },
  ];

  useEffect(() => {
    requestLocationPermission();
    loadAllOffers();
    
    // Auto-rotate banners
    const bannerInterval = setInterval(() => {
      setCurrentBannerIndex(prev => (prev + 1) % banners.length);
    }, 4000);

    return () => clearInterval(bannerInterval);
  }, []);

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        loadAllOffers();
        return;
      }
      getCurrentLocation();
    } catch (error) {
      console.warn('Error requesting location permission:', error);
      loadAllOffers();
    }
  };

  const getCurrentLocation = async () => {
    try {
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude } = location.coords;
      setLocation({ latitude, longitude });
      loadAllOffers(latitude, longitude);
    } catch (error) {
      console.error('Error getting location:', error);
      loadAllOffers();
    }
  };

  const loadAllOffers = async (lat = null, lng = null) => {
    try {
      // Mock data for different sections
      const mockOffers = generateMockOffers();
      
      setOffers(mockOffers);
      setEndingSoonOffers(mockOffers.filter(offer => 
        offer.expiresAt.getTime() - Date.now() < 2 * 60 * 60 * 1000
      ));
      setNearbyOffers(mockOffers.filter(offer => offer.restaurant.distance < 1));
      setPopularOffers(mockOffers.filter(offer => offer.claimedCount > 50));
      
      // Load featured restaurants
      const mockRestaurants = generateMockRestaurants();
      setFeaturedRestaurants(mockRestaurants);
      
    } catch (error) {
      console.error('Error loading offers:', error);
      Alert.alert('Error', 'Failed to load offers. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const generateMockOffers = () => [
    {
      id: '1',
      title: '20% Off All Pizzas',
      description: 'Get 20% off on all pizza orders - Margherita, Pepperoni, BBQ Chicken & more!',
      restaurant: {
        name: 'Mario\'s Pizza',
        image: getRandomFoodImage('pizza'),
        distance: 0.5,
        rating: 4.5,
      },
      discount: '20% OFF',
      expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 hour
      category: 'pizza',
      claimedCount: 127,
    },
    {
      id: '2',
      title: 'Buy 1 Get 1 Free Coffee',
      description: 'Free coffee with any coffee purchase - Espresso, Latte, Cappuccino & more!',
      restaurant: {
        name: 'Coffee Corner',
        image: getRandomFoodImage('coffee'),
        distance: 0.3,
        rating: 4.2,
      },
      discount: 'BOGO',
      expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours
      category: 'coffee',
      claimedCount: 89,
    },
    {
      id: '3',
      title: '$5 Off Lunch Special',
      description: 'Save $5 on any lunch combo - Fresh salads, wraps & healthy bowls!',
      restaurant: {
        name: 'Healthy Bites',
        image: getRandomFoodImage('healthy'),
        distance: 0.8,
        rating: 4.7,
      },
      discount: '$5 OFF',
      expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours
      category: 'healthy',
      claimedCount: 156,
    },
    {
      id: '4',
      title: 'Happy Hour Special',
      description: '30% off all drinks from 4-6 PM - Cocktails, beer & wine!',
      restaurant: {
        name: 'Sunset Bar',
        image: getRandomFoodImage('drinks'),
        distance: 1.2,
        rating: 4.3,
      },
      discount: '30% OFF',
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000), // 8 hours
      category: 'drinks',
      claimedCount: 73,
    },
    {
      id: '5',
      title: 'Burger Bonanza',
      description: 'Get 2 burgers for the price of 1 - Classic, BBQ, Mushroom & more!',
      restaurant: {
        name: 'Burger House',
        image: getRandomFoodImage('burger'),
        distance: 0.6,
        rating: 4.6,
      },
      discount: 'BOGO',
      expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000), // 3 hours
      category: 'burger',
      claimedCount: 203,
    },
    {
      id: '6',
      title: 'Asian Fusion Feast',
      description: '15% off all Asian dishes - Sushi, Ramen, Stir-fry & more!',
      restaurant: {
        name: 'Golden Dragon',
        image: getRandomFoodImage('asian'),
        distance: 1.0,
        rating: 4.8,
      },
      discount: '15% OFF',
      expiresAt: new Date(Date.now() + 5 * 60 * 60 * 1000), // 5 hours
      category: 'asian',
      claimedCount: 94,
    },
    {
      id: '7',
      title: 'Sweet Treats Special',
      description: 'Buy any dessert, get a coffee for free!',
      restaurant: {
        name: 'Sugar & Spice',
        image: getRandomFoodImage('dessert'),
        distance: 0.4,
        rating: 4.4,
      },
      discount: 'FREE COFFEE',
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
      category: 'dessert',
      claimedCount: 67,
    },
    {
      id: '8',
      title: 'Seafood Saturday',
      description: '25% off all seafood dishes - Fresh catch of the day!',
      restaurant: {
        name: 'Ocean\'s Bounty',
        image: getRandomFoodImage('seafood'),
        distance: 1.5,
        rating: 4.9,
      },
      discount: '25% OFF',
      expiresAt: new Date(Date.now() + 7 * 60 * 60 * 1000), // 7 hours
      category: 'seafood',
      claimedCount: 45,
    },
  ];

  const generateMockRestaurants = () => [
    {
      id: '1',
      name: 'Bella Vista Ristorante',
      image: getRandomFoodImage('pizza'),
      cuisine: 'Italian',
      rating: 4.8,
      reviewCount: 324,
      distance: 0.7,
      deliveryTime: 25,
      minOrder: 15,
      isOpen: true,
    },
    {
      id: '2',
      name: 'Golden Dragon Palace',
      image: getRandomFoodImage('asian'),
      cuisine: 'Chinese',
      rating: 4.6,
      reviewCount: 289,
      distance: 1.2,
      deliveryTime: 30,
      minOrder: 12,
      isOpen: true,
    },
    {
      id: '3',
      name: 'Burger House Deluxe',
      image: getRandomFoodImage('burger'),
      cuisine: 'American',
      rating: 4.4,
      reviewCount: 156,
      distance: 0.5,
      deliveryTime: 20,
      minOrder: 10,
      isOpen: true,
    },
    {
      id: '4',
      name: 'Healthy Bites Cafe',
      image: getRandomFoodImage('healthy'),
      cuisine: 'Healthy',
      rating: 4.7,
      reviewCount: 203,
      distance: 0.9,
      deliveryTime: 22,
      minOrder: 8,
      isOpen: true,
    },
  ];

  const onRefresh = () => {
    setRefreshing(true);
    if (location) {
      loadAllOffers(location.latitude, location.longitude);
    } else {
      getCurrentLocation();
    }
  };

  const handleQuickAction = (actionId) => {
    switch (actionId) {
      case 'nearme':
        // Filter and show nearby offers
        break;
      case 'ending':
        // Navigate to ending soon offers
        break;
      case 'rated':
        // Show top rated offers
        break;
      case 'new':
        // Show new offers
        break;
    }
  };

  const renderOfferCard = ({ item }) => (
    <ModernOfferCard 
      offer={item} 
      onPress={() => navigation.navigate('OfferDetail', { 
        offer: {
          ...item,
          expiresAt: item.expiresAt.toISOString()
        }
      })}
      style={styles.offerCard}
    />
  );

  const renderEndingSoonCard = ({ item }) => (
    <View style={styles.endingSoonCard}>
      <ModernOfferCard 
        offer={item} 
        onPress={() => navigation.navigate('OfferDetail', { 
          offer: {
            ...item,
            expiresAt: item.expiresAt.toISOString()
          }
        })}
        style={styles.compactCard}
      />
    </View>
  );

  const renderHeroBanner = () => {
    const currentBanner = banners[currentBannerIndex];
    
    return (
      <View style={styles.heroBanner}>
        <Image source={{ uri: currentBanner.image }} style={styles.bannerImage} />
                 <View style={[styles.bannerOverlay, { backgroundColor: currentBanner.backgroundColor }]}>
           <View style={styles.bannerTextContainer}>
             <Text style={styles.bannerTitle}>{currentBanner.title}</Text>
             <Text style={styles.bannerSubtitle}>{currentBanner.subtitle}</Text>
           </View>
           <TouchableOpacity style={styles.bannerButton}>
             <Text style={styles.bannerButtonText}>Explore</Text>
           </TouchableOpacity>
         </View>
        
        {/* Banner Indicators */}
        <View style={styles.bannerIndicators}>
          {banners.map((_, index) => (
            <View
              key={index}
              style={[
                styles.bannerIndicator,
                index === currentBannerIndex && styles.bannerIndicatorActive
              ]}
            />
          ))}
        </View>
      </View>
    );
  };

  const renderQuickActions = () => (
    <View style={styles.quickActionsContainer}>
              <Text style={[styles.sectionTitle, styles.quickActionTitle]}>Quick Actions</Text>
      <View style={styles.quickActions}>
        {quickActions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={styles.quickAction}
            onPress={() => handleQuickAction(action.id)}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: action.color }]}>
              <Icon name={action.icon} size={20} color={COLORS.textInverse} />
            </View>
            <Text style={styles.quickActionText}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );



  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.locationContainer}
          onPress={() => {
            // Show location picker or navigate to location selection
            Alert.alert(
              'Change Location',
              'Select your preferred location',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Downtown Toronto', onPress: () => setLocation({ name: 'Downtown Toronto' }) },
                { text: 'North York', onPress: () => setLocation({ name: 'North York' }) },
                { text: 'Scarborough', onPress: () => setLocation({ name: 'Scarborough' }) },
                { text: 'Etobicoke', onPress: () => setLocation({ name: 'Etobicoke' }) },
                { text: 'Markham', onPress: () => setLocation({ name: 'Markham' }) },
              ]
            );
          }}
        >
          <Icon name="location" size={16} color={COLORS.textSecondary} />
          <Text style={styles.locationText}>
            {location?.name || 'Downtown Toronto'}
          </Text>
          <Icon name="chevron-down" size={16} color={COLORS.textSecondary} />
        </TouchableOpacity>
        
        <View style={styles.headerRight}>
          {/* Points Balance */}
          <TouchableOpacity style={styles.pointsBalance}>
            <Icon name="gift" size={16} color={COLORS.warning} />
            <Text style={styles.pointsText}>{userPoints} points</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.notificationButton}>
            <Icon name="notifications-outline" size={24} color={COLORS.textSecondary} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.profileButton}>
            <Image
              source={{ uri: 'https://via.placeholder.com/32x32' }}
              style={styles.profileAvatar}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <TouchableOpacity 
        style={styles.searchBar}
        onPress={() => navigation.navigate('Search')}
      >
        <Icon name="search" size={20} color={COLORS.textSecondary} />
        <Text style={styles.searchPlaceholder}>Search restaurants, cuisines...</Text>
        <Icon name="mic" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>

      {/* Points Balance moved to header */}

      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.accent]}
            tintColor={COLORS.accent}
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Hero Banner */}
        {renderHeroBanner()}

        {/* Quick Actions */}
        {renderQuickActions()}

        {/* Food Categories */}
        <FoodCategoryShowcase 
          onCategoryPress={(category) => {
            console.log('Category pressed:', category.name);
            // Navigate to category-specific offers
            navigation.navigate('Search', { category: category.id });
          }}
        />

        {/* Featured Restaurants */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🏆 Featured Restaurants</Text>
            <TouchableOpacity>
              <Text style={styles.sectionSeeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {featuredRestaurants.map((restaurant) => (
            <FeaturedRestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              onPress={() => navigation.navigate('RestaurantDetail', { 
                restaurant: restaurant 
              })}
            />
          ))}
        </View>

        {/* Offers Ending Soon */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔥 Ending Soon</Text>
            <TouchableOpacity>
              <Text style={styles.sectionSeeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={endingSoonOffers}
            renderItem={renderEndingSoonCard}
            keyExtractor={(item) => `ending-${item.id}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          />
        </View>

        {/* Near You */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📍 Near You</Text>
            <TouchableOpacity>
              <Text style={styles.sectionSeeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={nearbyOffers}
            renderItem={renderOfferCard}
            keyExtractor={(item) => `nearby-${item.id}`}
            scrollEnabled={false}
          />
        </View>

        {/* Popular This Week */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⭐ Popular This Week</Text>
            <TouchableOpacity>
              <Text style={styles.sectionSeeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {popularOffers.map((offer) => (
            <View key={`popular-${offer.id}`} style={styles.popularOfferContainer}>
              <ModernOfferCard 
                offer={offer} 
                onPress={() => navigation.navigate('OfferDetail', { 
                  offer: {
                    ...offer,
                    expiresAt: offer.expiresAt.toISOString()
                  }
                })}
              />
              <View style={styles.socialProof}>
                <Icon name="people" size={14} color={COLORS.textSecondary} />
                <Text style={styles.socialProofText}>
                  {offer.claimedCount} people claimed this
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background,
  },
  
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: SPACING.sm, // Added horizontal padding
    paddingVertical: SPACING.xs, // Added vertical padding
    borderRadius: RADIUS.sm, // Added border radius
    backgroundColor: COLORS.backgroundSecondary, // Added background color
  },
  
  locationText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginHorizontal: SPACING.sm,
    marginVertical: SPACING.xs, // Added vertical margin
  },
  
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  notificationButton: {
    position: 'relative',
    marginRight: SPACING.sm, // Reduced from base to sm for better alignment
  },
  
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
  },
  
  profileButton: {
    // Profile button styles
  },
  
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    marginHorizontal: SPACING.base,
    borderRadius: RADIUS.base,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.base,
  },
  
  searchPlaceholder: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.md,
  },
  
  pointsBalance: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
    ...SHADOWS.small,
  },
  
  pointsText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginLeft: SPACING.xs,
  },
  
  scrollView: {
    flex: 1,
  },
  
  heroBanner: {
    height: 180,
    marginHorizontal: SPACING.base,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    position: 'relative',
  },
  
  bannerImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  
  bannerOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)', // Much more transparent overlay
    // Add a subtle gradient effect for better text readability
    position: 'relative',
  },
  
  bannerTextContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Semi-transparent background for text
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
    alignItems: 'center',
  },
  
  bannerTitle: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textInverse,
    textAlign: 'center',
    marginBottom: SPACING.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  
  bannerSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textInverse,
    textAlign: 'center',
    marginBottom: SPACING.base,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  
  bannerButton: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    ...SHADOWS.base,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  
  bannerButtonText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
  },
  
  bannerIndicators: {
    position: 'absolute',
    bottom: SPACING.base,
    alignSelf: 'center',
    flexDirection: 'row',
  },
  
  bannerIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.6)',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.3)',
  },
  
  bannerIndicatorActive: {
    backgroundColor: COLORS.textInverse,
    borderColor: 'rgba(0,0,0,0.5)',
    transform: [{ scale: 1.2 }],
  },
  
  quickActionsContainer: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm, // Added vertical padding
    marginBottom: SPACING.base, // Reduced from lg to base for less space
  },
  
  quickActionTitle: {
    marginBottom: SPACING.md, // Added margin bottom for better spacing
  },
  
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm, // Added top padding for better spacing
  },
  
  quickAction: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: SPACING.xs, // Added horizontal padding for better spacing
  },
  
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md, // Increased from sm to md for more space
  },
  
  quickActionText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs, // Added small margin top for extra spacing
  },
  
  section: {
    marginBottom: SPACING.xl,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.base,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
  },
  
  sectionSeeAll: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.primary,
  },
  
  horizontalList: {
    paddingLeft: SPACING.base,
  },
  
  endingSoonCard: {
    width: width * 0.8,
    marginRight: SPACING.base,
  },
  
  compactCard: {
    // Compact card styles
  },
  
  offerCard: {
    marginHorizontal: SPACING.base,
    marginBottom: SPACING.base,
  },
  
  popularOfferContainer: {
    marginHorizontal: SPACING.base,
    marginBottom: SPACING.base,
  },
  
  socialProof: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.sm,
  },
  
  socialProofText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
});

export default EnhancedHomeScreen;
