import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  FlatList,
  Alert
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberHeader from '../../components/common/UberHeader';
import UberButton from '../../components/common/UberButton';
import ModernOfferCard from '../../components/offers/ModernOfferCard';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const FavoritesScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('restaurants'); // 'restaurants' or 'offers'

  // Mock favorite restaurants
  const favoriteRestaurants = [
    {
      id: '1',
      name: 'Bella Vista Italian',
      cuisine: 'Italian',
      rating: 4.6,
      reviewCount: 234,
      distance: '0.8 km',
      image: 'https://via.placeholder.com/400x200',
      priceRange: '$$',
      isOpen: true,
      estimatedTime: '15-25 min',
      description: 'Authentic Italian cuisine with fresh ingredients',
      activeOffers: 2,
      lastVisited: '2024-01-15',
      totalOrders: 5,
    },
    {
      id: '2',
      name: 'Sushi Express',
      cuisine: 'Japanese',
      rating: 4.4,
      reviewCount: 189,
      distance: '1.2 km',
      image: 'https://via.placeholder.com/400x200',
      priceRange: '$$$',
      isOpen: false,
      estimatedTime: '20-30 min',
      description: 'Fresh sushi and Japanese favorites',
      activeOffers: 1,
      lastVisited: '2024-01-12',
      totalOrders: 3,
    },
    {
      id: '3',
      name: 'Burger Junction',
      cuisine: 'American',
      rating: 4.2,
      reviewCount: 156,
      distance: '2.1 km',
      image: 'https://via.placeholder.com/400x200',
      priceRange: '$',
      isOpen: true,
      estimatedTime: '10-20 min',
      description: 'Gourmet burgers and crispy fries',
      activeOffers: 3,
      lastVisited: '2024-01-10',
      totalOrders: 8,
    },
  ];

  // Mock favorite offers
  const favoriteOffers = [
    {
      id: '1',
      title: '20% Off Pasta Dishes',
      description: 'Get 20% off all pasta dishes every Tuesday',
      discount: '20% OFF',
      expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      category: 'Food',
      restaurant: { 
        name: 'Bella Vista Italian', 
        distance: 0.8,
        image: 'https://via.placeholder.com/400x200'
      },
      savedDate: '2024-01-18',
      isExpiringSoon: false,
    },
    {
      id: '2',
      title: 'Buy 1 Get 1 Free Appetizer',
      description: 'Free appetizer with any main course',
      discount: 'BOGO',
      expiresAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      category: 'Food',
      restaurant: { 
        name: 'Bella Vista Italian', 
        distance: 0.8,
        image: 'https://via.placeholder.com/400x200'
      },
      savedDate: '2024-01-16',
      isExpiringSoon: true,
    },
    {
      id: '3',
      title: 'Happy Hour Special',
      description: '30% off all drinks from 4-6 PM',
      discount: '30% OFF',
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
      category: 'Drinks',
      restaurant: { 
        name: 'Sunset Bar', 
        distance: 1.2,
        image: 'https://via.placeholder.com/400x200'
      },
      savedDate: '2024-01-14',
      isExpiringSoon: true,
    },
  ];

  const handleRemoveFromFavorites = (type, id, name) => {
    Alert.alert(
      "Remove from Favorites",
      `Are you sure you want to remove "${name}" from your favorites?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Remove", 
          style: "destructive",
          onPress: () => {
            // Here you would remove from actual favorites
            Alert.alert("Removed", `${name} has been removed from your favorites`);
          }
        }
      ]
    );
  };

  const renderTabBar = () => (
    <View style={styles.tabBar}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'restaurants' && styles.activeTab]}
        onPress={() => setActiveTab('restaurants')}
      >
        <Icon 
          name="restaurant" 
          size={20} 
          color={activeTab === 'restaurants' ? COLORS.primary : COLORS.textSecondary} 
        />
        <Text style={[styles.tabText, activeTab === 'restaurants' && styles.activeTabText]}>
          Restaurants ({favoriteRestaurants.length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'offers' && styles.activeTab]}
        onPress={() => setActiveTab('offers')}
      >
        <Icon 
          name="gift" 
          size={20} 
          color={activeTab === 'offers' ? COLORS.primary : COLORS.textSecondary} 
        />
        <Text style={[styles.tabText, activeTab === 'offers' && styles.activeTabText]}>
          Offers ({favoriteOffers.length})
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderRestaurantCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.restaurantCard}
      onPress={() => navigation.navigate('RestaurantDetail', { restaurant: item })}
    >
      <Image source={{ uri: item.image }} style={styles.restaurantImage} />
      
      <View style={styles.restaurantContent}>
        <View style={styles.restaurantHeader}>
          <Text style={styles.restaurantName}>{item.name}</Text>
          <TouchableOpacity 
            style={styles.favoriteButton}
            onPress={() => handleRemoveFromFavorites('restaurant', item.id, item.name)}
          >
            <Icon name="heart" size={20} color={COLORS.error} />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.restaurantCuisine}>{item.cuisine}</Text>
        
        <View style={styles.restaurantMeta}>
          <View style={styles.ratingContainer}>
            <Icon name="star" size={14} color={COLORS.warning} />
            <Text style={styles.rating}>{item.rating}</Text>
            <Text style={styles.reviewCount}>({item.reviewCount})</Text>
          </View>
          
          <Text style={styles.metaBullet}>•</Text>
          <Text style={styles.distance}>{item.distance}</Text>
          <Text style={styles.metaBullet}>•</Text>
          <Text style={styles.priceRange}>{item.priceRange}</Text>
        </View>
        
        <View style={styles.restaurantStats}>
          <View style={styles.statItem}>
            <Icon name="time" size={14} color={COLORS.textSecondary} />
            <Text style={styles.statText}>{item.estimatedTime}</Text>
          </View>
          
          <View style={styles.statItem}>
            <Icon name="gift" size={14} color={COLORS.accent} />
            <Text style={styles.statText}>{item.activeOffers} offers</Text>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: item.isOpen ? COLORS.success : COLORS.error }]}>
            <Text style={styles.statusText}>{item.isOpen ? 'Open' : 'Closed'}</Text>
          </View>
        </View>
        
        <View style={styles.restaurantFooter}>
          <Text style={styles.lastVisited}>Last visited: {item.lastVisited}</Text>
          <Text style={styles.totalOrders}>{item.totalOrders} orders</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderOfferCard = ({ item }) => (
    <View style={styles.offerCardContainer}>
      <ModernOfferCard
        offer={item}
        onPress={() => navigation.navigate('OfferDetail', { 
          offer: { ...item, expiresAt: item.expiresAt.toISOString() }
        })}
        style={styles.offerCard}
      />
      
      <View style={styles.offerMeta}>
        <View style={styles.offerInfo}>
          <Text style={styles.savedDate}>Saved on {item.savedDate}</Text>
          {item.isExpiringSoon && (
            <View style={styles.expiringBadge}>
              <Icon name="time" size={12} color={COLORS.error} />
              <Text style={styles.expiringText}>Expiring Soon!</Text>
            </View>
          )}
        </View>
        
        <TouchableOpacity 
          style={styles.removeOfferButton}
          onPress={() => handleRemoveFromFavorites('offer', item.id, item.title)}
        >
          <Icon name="heart" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon 
        name={activeTab === 'restaurants' ? "restaurant-outline" : "gift-outline"} 
        size={64} 
        color={COLORS.textTertiary} 
      />
      <Text style={styles.emptyTitle}>
        No {activeTab === 'restaurants' ? 'Favorite Restaurants' : 'Saved Offers'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {activeTab === 'restaurants' 
          ? 'Start exploring restaurants and tap the heart icon to save your favorites'
          : 'Browse offers and tap the heart icon to save them for later'
        }
      </Text>
      <UberButton
        title={`Find ${activeTab === 'restaurants' ? 'Restaurants' : 'Offers'}`}
        onPress={() => navigation.navigate('Home')}
        style={styles.findButton}
      />
    </View>
  );

  const renderContent = () => {
    if (activeTab === 'restaurants') {
      return favoriteRestaurants.length > 0 ? (
        <FlatList
          data={favoriteRestaurants}
          renderItem={renderRestaurantCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      ) : renderEmptyState();
    } else {
      return favoriteOffers.length > 0 ? (
        <FlatList
          data={favoriteOffers}
          renderItem={renderOfferCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      ) : renderEmptyState();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <UberHeader
        title="Favorites"
        onLeftPress={() => navigation.goBack()}
        rightIcon={<Icon name="filter" size={24} color={COLORS.textPrimary} />}
        onRightPress={() => Alert.alert("Filter", "Filter options coming soon")}
      />

      {renderTabBar()}
      
      <View style={styles.content}>
        {renderContent()}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  
  tabText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  activeTabText: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  
  content: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  
  listContent: {
    padding: SPACING.base,
  },
  
  // Restaurant Card Styles
  restaurantCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
    overflow: 'hidden',
    ...SHADOWS.base,
  },
  
  restaurantImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  
  restaurantContent: {
    padding: SPACING.base,
  },
  
  restaurantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xs,
  },
  
  restaurantName: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: SPACING.base,
  },
  
  favoriteButton: {
    padding: SPACING.xs,
  },
  
  restaurantCuisine: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  
  restaurantMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  rating: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginLeft: SPACING.xs,
  },
  
  reviewCount: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  metaBullet: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.sm,
  },
  
  distance: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  priceRange: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
  },
  
  restaurantStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.base,
  },
  
  statText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginLeft: 'auto',
  },
  
  statusText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textInverse,
  },
  
  restaurantFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  
  lastVisited: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textTertiary,
  },
  
  totalOrders: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.accent,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  // Offer Card Styles
  offerCardContainer: {
    marginBottom: SPACING.base,
  },
  
  offerCard: {
    marginBottom: SPACING.sm,
  },
  
  offerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
    ...SHADOWS.sm,
  },
  
  offerInfo: {
    flex: 1,
  },
  
  savedDate: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textTertiary,
    marginBottom: SPACING.xs,
  },
  
  expiringBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.error + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  
  expiringText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.error,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    marginLeft: SPACING.xs,
  },
  
  removeOfferButton: {
    padding: SPACING.xs,
  },
  
  // Empty State Styles
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textSecondary,
    marginTop: SPACING.base,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  
  emptySubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textTertiary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
    marginBottom: SPACING.xl,
  },
  
  findButton: {
    minWidth: 200,
  },
});

export default FavoritesScreen;
