import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Alert,
  Animated,
  PanResponder
} from 'react-native';
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';
import UberHeader from '../../components/common/UberHeader';
import UberButton from '../../components/common/UberButton';
import ModernOfferCard from '../../components/offers/ModernOfferCard';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

const MapViewScreen = ({ navigation }) => {
  const mapRef = useRef(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [region, setRegion] = useState({
    latitude: 43.6532,
    longitude: -79.3832,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [mapType, setMapType] = useState('standard');
  const [showTraffic, setShowTraffic] = useState(false);
  const slideAnim = useRef(new Animated.Value(height)).current;

  // Mock restaurant data with coordinates
  const restaurants = [
    {
      id: '1',
      name: 'Bella Vista Italian',
      cuisine: 'Italian',
      rating: 4.6,
      reviewCount: 234,
      distance: 0.8,
      image: 'https://via.placeholder.com/400x200',
      priceRange: '$$',
      isOpen: true,
      estimatedTime: '15-25 min',
      coordinate: {
        latitude: 43.6532,
        longitude: -79.3832,
      },
      offers: [
        {
          id: '1',
          title: '20% Off Pasta Dishes',
          description: 'Get 20% off all pasta dishes every Tuesday',
          discount: '20% OFF',
          expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          category: 'Food',
        }
      ]
    },
    {
      id: '2',
      name: 'Sushi Express',
      cuisine: 'Japanese',
      rating: 4.4,
      reviewCount: 189,
      distance: 1.2,
      image: 'https://via.placeholder.com/400x200',
      priceRange: '$$$',
      isOpen: true,
      estimatedTime: '20-30 min',
      coordinate: {
        latitude: 43.6562,
        longitude: -79.3902,
      },
      offers: [
        {
          id: '2',
          title: 'Happy Hour Sushi',
          description: '50% off all sushi rolls 3-5 PM',
          discount: '50% OFF',
          expiresAt: new Date(Date.now() + 5 * 60 * 60 * 1000),
          category: 'Food',
        }
      ]
    },
    {
      id: '3',
      name: 'Burger Junction',
      cuisine: 'American',
      rating: 4.2,
      reviewCount: 156,
      distance: 2.1,
      image: 'https://via.placeholder.com/400x200',
      priceRange: '$',
      isOpen: false,
      estimatedTime: '10-20 min',
      coordinate: {
        latitude: 43.6502,
        longitude: -79.3762,
      },
      offers: [
        {
          id: '3',
          title: 'Buy 1 Get 1 Free Burger',
          description: 'Free burger with any combo meal',
          discount: 'BOGO',
          expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          category: 'Food',
        }
      ]
    },
    {
      id: '4',
      name: 'Pizza Palace',
      cuisine: 'Italian',
      rating: 4.3,
      reviewCount: 278,
      distance: 1.8,
      image: 'https://via.placeholder.com/400x200',
      priceRange: '$$',
      isOpen: true,
      estimatedTime: '25-35 min',
      coordinate: {
        latitude: 43.6612,
        longitude: -79.3732,
      },
      offers: [
        {
          id: '4',
          title: 'Large Pizza Deal',
          description: '$5 off any large pizza',
          discount: '$5 OFF',
          expiresAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
          category: 'Food',
        }
      ]
    },
  ];

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dy) > 20;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (gestureState.dy > 0) {
          slideAnim.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dy > 100) {
          hideRestaurantDetails();
        } else {
          Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  const showRestaurantDetails = (restaurant) => {
    setSelectedRestaurant(restaurant);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
  };

  const hideRestaurantDetails = () => {
    Animated.timing(slideAnim, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setSelectedRestaurant(null);
    });
  };

  const handleMarkerPress = (restaurant) => {
    showRestaurantDetails(restaurant);
    
    // Animate to marker
    mapRef.current?.animateToRegion({
      ...restaurant.coordinate,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }, 1000);
  };

  const handleMyLocation = () => {
    // In a real app, you'd get the user's actual location
    const userLocation = {
      latitude: 43.6532,
      longitude: -79.3832,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    };
    
    mapRef.current?.animateToRegion(userLocation, 1000);
  };

  const toggleMapType = () => {
    setMapType(mapType === 'standard' ? 'satellite' : 'standard');
  };

  const getMarkerColor = (restaurant) => {
    if (!restaurant.isOpen) return COLORS.textTertiary;
    if (restaurant.offers.length > 0) return COLORS.accent;
    return COLORS.primary;
  };

  const renderCustomMarker = (restaurant) => (
    <View style={[styles.customMarker, { backgroundColor: getMarkerColor(restaurant) }]}>
      <Icon 
        name="restaurant" 
        size={16} 
        color={COLORS.textInverse} 
      />
      {restaurant.offers.length > 0 && (
        <View style={styles.offerBadge}>
          <Text style={styles.offerBadgeText}>{restaurant.offers.length}</Text>
        </View>
      )}
    </View>
  );

  const renderRestaurantDetails = () => {
    if (!selectedRestaurant) return null;

    return (
      <Animated.View 
        style={[
          styles.restaurantDetails,
          {
            transform: [{ translateY: slideAnim }]
          }
        ]}
        {...panResponder.panHandlers}
      >
        <View style={styles.dragHandle} />
        
        <View style={styles.restaurantHeader}>
          <View style={styles.restaurantInfo}>
            <Text style={styles.restaurantName}>{selectedRestaurant.name}</Text>
            <Text style={styles.restaurantCuisine}>{selectedRestaurant.cuisine}</Text>
            
            <View style={styles.restaurantMeta}>
              <View style={styles.ratingContainer}>
                <Icon name="star" size={14} color={COLORS.warning} />
                <Text style={styles.rating}>{selectedRestaurant.rating}</Text>
                <Text style={styles.reviewCount}>({selectedRestaurant.reviewCount})</Text>
              </View>
              
              <Text style={styles.metaBullet}>•</Text>
              <Text style={styles.distance}>{selectedRestaurant.distance}km</Text>
              <Text style={styles.metaBullet}>•</Text>
              <Text style={styles.priceRange}>{selectedRestaurant.priceRange}</Text>
              
              <View style={[styles.statusBadge, { 
                backgroundColor: selectedRestaurant.isOpen ? COLORS.success : COLORS.error 
              }]}>
                <Text style={styles.statusText}>
                  {selectedRestaurant.isOpen ? 'Open' : 'Closed'}
                </Text>
              </View>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={hideRestaurantDetails}
          >
            <Icon name="close" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {selectedRestaurant.offers.length > 0 && (
          <View style={styles.offersSection}>
            <Text style={styles.offersTitle}>Available Offers ({selectedRestaurant.offers.length})</Text>
            {selectedRestaurant.offers.map((offer) => (
              <ModernOfferCard
                key={offer.id}
                offer={{
                  ...offer,
                  restaurant: {
                    name: selectedRestaurant.name,
                    distance: selectedRestaurant.distance,
                    image: selectedRestaurant.image
                  }
                }}
                onPress={() => navigation.navigate('OfferDetail', { 
                  offer: { 
                    ...offer, 
                    restaurant: selectedRestaurant,
                    expiresAt: offer.expiresAt.toISOString() 
                  }
                })}
                style={styles.offerCard}
              />
            ))}
          </View>
        )}

        <View style={styles.actionButtons}>
          <UberButton
            title="View Restaurant"
            variant="secondary"
            onPress={() => navigation.navigate('RestaurantDetail', { restaurant: selectedRestaurant })}
            style={styles.actionButton}
          />
          
          <UberButton
            title="Get Directions"
            onPress={() => Alert.alert("Directions", "Opening maps for directions...")}
            style={styles.actionButton}
            icon={<Icon name="navigate" size={20} color={COLORS.textInverse} />}
          />
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <UberHeader
        title="Map View"
        onLeftPress={() => navigation.goBack()}
        rightIcon={<Icon name="filter" size={24} color={COLORS.textPrimary} />}
        onRightPress={() => Alert.alert("Filter", "Map filters coming soon")}
        style={styles.header}
      />

      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={region}
        mapType={mapType}
        showsTraffic={showTraffic}
        showsUserLocation={true}
        showsMyLocationButton={false}
        onRegionChangeComplete={setRegion}
      >
        {restaurants.map((restaurant) => (
          <Marker
            key={restaurant.id}
            coordinate={restaurant.coordinate}
            onPress={() => handleMarkerPress(restaurant)}
          >
            {renderCustomMarker(restaurant)}
            <Callout tooltip>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{restaurant.name}</Text>
                <Text style={styles.calloutSubtitle}>
                  {restaurant.offers.length} offers available
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Map Controls */}
      <View style={styles.mapControls}>
        <TouchableOpacity style={styles.controlButton} onPress={handleMyLocation}>
          <Icon name="locate" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={toggleMapType}>
          <Icon name="layers" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.controlButton} 
          onPress={() => setShowTraffic(!showTraffic)}
        >
          <Icon 
            name="car" 
            size={24} 
            color={showTraffic ? COLORS.accent : COLORS.primary} 
          />
        </TouchableOpacity>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendMarker, { backgroundColor: COLORS.accent }]} />
          <Text style={styles.legendText}>Has Offers</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendMarker, { backgroundColor: COLORS.primary }]} />
          <Text style={styles.legendText}>Open</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendMarker, { backgroundColor: COLORS.textTertiary }]} />
          <Text style={styles.legendText}>Closed</Text>
        </View>
      </View>

      {renderRestaurantDetails()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  header: {
    backgroundColor: COLORS.background,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  
  map: {
    flex: 1,
    marginTop: 90, // Account for header
  },
  
  mapControls: {
    position: 'absolute',
    right: SPACING.base,
    top: 140,
    zIndex: 50,
  },
  
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    ...SHADOWS.base,
  },
  
  legend: {
    position: 'absolute',
    bottom: SPACING.base,
    left: SPACING.base,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    ...SHADOWS.base,
  },
  
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  
  legendMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: SPACING.sm,
  },
  
  legendText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  // Custom Marker Styles
  customMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
    position: 'relative',
  },
  
  offerBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.error,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  offerBadgeText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
  },
  
  // Callout Styles
  callout: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    minWidth: 150,
    ...SHADOWS.base,
  },
  
  calloutTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  calloutSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  // Restaurant Details Panel
  restaurantDetails: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    maxHeight: height * 0.6,
    ...SHADOWS.lg,
  },
  
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginVertical: SPACING.sm,
  },
  
  restaurantHeader: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  restaurantInfo: {
    flex: 1,
  },
  
  restaurantName: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  restaurantCuisine: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  
  restaurantMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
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
  
  closeButton: {
    padding: SPACING.sm,
  },
  
  offersSection: {
    padding: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  offersTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.base,
  },
  
  offerCard: {
    marginBottom: SPACING.base,
  },
  
  actionButtons: {
    flexDirection: 'row',
    padding: SPACING.base,
  },
  
  actionButton: {
    flex: 1,
    marginHorizontal: SPACING.sm,
  },
});

export default MapViewScreen;
