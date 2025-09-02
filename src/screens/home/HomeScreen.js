import React, { useState, useEffect } from 'react';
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
  Dimensions
} from 'react-native';
import * as Location from 'expo-location';
import Icon from 'react-native-vector-icons/Ionicons';
import ModernOfferCard from '../../components/offers/ModernOfferCard';
import ModernFilterChips from '../../components/common/ModernFilterChips';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [location, setLocation] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('All');

  const filters = ['All', 'Food', 'Drinks', 'Desserts', 'Fast Food'];

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to find nearby offers.');
        loadOffers(); // Load offers without location
        return;
      }
      getCurrentLocation();
    } catch (error) {
      console.warn('Error requesting location permission:', error);
      loadOffers(); // Load offers without location
    }
  };

  const getCurrentLocation = async () => {
    try {
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude } = location.coords;
      setLocation({ latitude, longitude });
      loadOffers(latitude, longitude);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Location Error', 'Unable to get your location. Please enable location services.');
      loadOffers(); // Load offers without location
    }
  };

  const loadOffers = async (lat = null, lng = null) => {
    try {
      // Mock data for now - replace with actual API call
      const mockOffers = [
        {
          id: '1',
          title: '20% Off All Pizzas',
          description: 'Get 20% off on all pizza orders',
          restaurant: {
            name: 'Mario\'s Pizza',
            image: 'https://example.com/pizza.jpg',
            distance: 0.5,
          },
          discount: '20%',
          expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
          category: 'Food',
        },
        {
          id: '2',
          title: 'Buy 1 Get 1 Free Coffee',
          description: 'Free coffee with any coffee purchase',
          restaurant: {
            name: 'Coffee Corner',
            image: 'https://example.com/coffee.jpg',
            distance: 0.3,
          },
          discount: 'BOGO',
          expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
          category: 'Drinks',
        },
        {
          id: '3',
          title: '$5 Off Lunch Special',
          description: 'Save $5 on any lunch combo',
          restaurant: {
            name: 'Healthy Bites',
            image: 'https://example.com/healthy.jpg',
            distance: 0.8,
          },
          discount: '$5 OFF',
          expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 hour from now
          category: 'Food',
        },
      ];

      setOffers(mockOffers);
    } catch (error) {
      console.error('Error loading offers:', error);
      Alert.alert('Error', 'Failed to load offers. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (location) {
      loadOffers(location.latitude, location.longitude);
    } else {
      getCurrentLocation();
    }
  };

  const getFilteredOffers = () => {
    if (selectedFilter === 'All') {
      return offers;
    }
    return offers.filter(offer => offer.category === selectedFilter);
  };

  const renderOfferCard = ({ item }) => (
    <ModernOfferCard 
      offer={item} 
      onPress={() => navigation.navigate('OfferDetail', { 
        offer: {
          ...item,
          expiresAt: item.expiresAt.toISOString() // Convert Date to string for serialization
        }
      })}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>No offers found</Text>
      <Text style={styles.emptySubtitle}>
        {selectedFilter === 'All' 
          ? 'Check back later for new deals in your area'
          : `No ${selectedFilter.toLowerCase()} offers available right now`
        }
      </Text>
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
        <View style={styles.headerTop}>
          <View style={styles.locationContainer}>
            <Icon name="location" size={16} color={COLORS.textSecondary} />
            <Text style={styles.locationText}>Your Location</Text>
            <Icon name="chevron-down" size={16} color={COLORS.textSecondary} />
          </View>
          
          <TouchableOpacity style={styles.profileButton}>
            <Icon name="person-circle-outline" size={28} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
        
        {/* Search Bar */}
        <TouchableOpacity 
          style={styles.searchBar}
          onPress={() => navigation.navigate('Search')}
        >
          <Icon name="search" size={20} color={COLORS.textSecondary} />
          <Text style={styles.searchPlaceholder}>Search for restaurants, deals...</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ModernFilterChips 
        filters={filters}
        selectedFilter={selectedFilter}
        onFilterSelect={setSelectedFilter}
      />
      
      {/* Offers List */}
      <FlatList
        data={getFilteredOffers()}
        renderItem={renderOfferCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.accent]}
            tintColor={COLORS.accent}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        style={styles.list}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  header: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  locationText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textPrimary,
    marginHorizontal: SPACING.sm,
  },
  
  profileButton: {
    padding: SPACING.xs,
  },
  
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: SPACING.md,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
  },
  
  searchPlaceholder: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    marginLeft: SPACING.md,
    flex: 1,
  },
  
  list: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  
  listContainer: {
    padding: SPACING.base,
    paddingTop: SPACING.sm,
  },
  
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: SPACING['5xl'],
  },
  
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  
  emptySubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textTertiary,
    textAlign: 'center',
    paddingHorizontal: SPACING['2xl'],
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
  },
});

export default HomeScreen;
