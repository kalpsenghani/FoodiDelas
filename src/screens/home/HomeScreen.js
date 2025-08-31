import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  RefreshControl, 
  Alert 
} from 'react-native';
import * as Location from 'expo-location';
import OfferCard from '../../components/offers/OfferCard';
import FilterChips from '../../components/common/FilterChips';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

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
    <OfferCard 
      offer={item} 
      onPress={() => navigation.navigate('OfferDetail', { offer: item })}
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
    <View style={styles.container}>
      <FilterChips 
        filters={filters}
        selectedFilter={selectedFilter}
        onFilterSelect={setSelectedFilter}
      />
      
      <FlatList
        data={getFilteredOffers()}
        renderItem={renderOfferCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF6B35']}
            tintColor="#FF6B35"
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listContainer: {
    padding: 16,
    paddingTop: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});

export default HomeScreen;
