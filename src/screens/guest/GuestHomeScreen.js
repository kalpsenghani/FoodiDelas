import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Alert
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ModernOfferCard from '../../components/offers/ModernOfferCard';
import UberButton from '../../components/common/UberButton';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const GuestHomeScreen = ({ navigation }) => {
  const [sampleOffers, setSampleOffers] = useState([]);
  const [showLocationPrompt, setShowLocationPrompt] = useState(true);

  useEffect(() => {
    // Load sample offers for guest users
    loadSampleOffers();
  }, []);

  const loadSampleOffers = () => {
    const offers = [
      {
        id: '1',
        title: '20% Off All Pizzas',
        description: 'Get 20% off on all pizza orders',
        restaurant: {
          name: 'Mario\'s Pizza',
          image: 'https://via.placeholder.com/400x200',
          distance: 0.5,
        },
        discount: '20% OFF',
        expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
        category: 'Food',
      },
      {
        id: '2',
        title: 'Buy 1 Get 1 Free Coffee',
        description: 'Free coffee with any coffee purchase',
        restaurant: {
          name: 'Coffee Corner',
          image: 'https://via.placeholder.com/400x200',
          distance: 0.3,
        },
        discount: 'BOGO',
        expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
        category: 'Drinks',
      },
      {
        id: '3',
        title: '$5 Off Lunch Special',
        description: 'Save $5 on any lunch combo',
        restaurant: {
          name: 'Healthy Bites',
          image: 'https://via.placeholder.com/400x200',
          distance: 0.8,
        },
        discount: '$5 OFF',
        expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000),
        category: 'Food',
      },
    ];
    setSampleOffers(offers);
  };

  const handleOfferPress = () => {
    showAuthPrompt('claim this offer');
  };

  const handleSearchPress = () => {
    showAuthPrompt('search for deals');
  };

  const handleLocationPress = () => {
    Alert.alert(
      "Enable Location",
      "Allow FoodiDeals to access your location to find nearby restaurants and deals.",
      [
        { text: "Not Now", style: "cancel" },
        { text: "Enable", onPress: () => setShowLocationPrompt(false) }
      ]
    );
  };

  const showAuthPrompt = (action) => {
    Alert.alert(
      "Join FoodiDeals",
      `Create a free account to ${action} and start earning points!`,
      [
        { text: "Continue as Guest", style: "cancel" },
        { text: "Sign Up Free", onPress: () => navigation.navigate('Welcome') },
        { text: "Sign In", onPress: () => navigation.navigate('Login') }
      ]
    );
  };

  const renderOfferCard = ({ item }) => (
    <View style={styles.offerCardContainer}>
      <ModernOfferCard 
        offer={item} 
        onPress={handleOfferPress}
        style={styles.sampleCard}
      />
      <TouchableOpacity 
        style={styles.loginOverlay}
        onPress={handleOfferPress}
      >
        <View style={styles.overlayContent}>
          <Icon name="lock-closed" size={24} color={COLORS.textInverse} />
          <Text style={styles.overlayText}>Login to Claim</Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderLocationPrompt = () => {
    if (!showLocationPrompt) return null;
    
    return (
      <View style={styles.locationPromptCard}>
        <View style={styles.locationPromptContent}>
          <Icon name="location" size={32} color={COLORS.secondary} />
          <View style={styles.locationPromptText}>
            <Text style={styles.locationPromptTitle}>Find deals near you</Text>
            <Text style={styles.locationPromptSubtitle}>
              Enable location to discover restaurants and offers in your area
            </Text>
          </View>
        </View>
        <View style={styles.locationPromptActions}>
          <TouchableOpacity 
            style={styles.locationEnableButton}
            onPress={handleLocationPress}
          >
            <Text style={styles.locationEnableText}>Enable Location</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.locationSkipButton}
            onPress={() => setShowLocationPrompt(false)}
          >
            <Text style={styles.locationSkipText}>Not Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderWhatIsNew = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>What's New</Text>
      <View style={styles.featureGrid}>
        <View style={styles.featureCard}>
          <Icon name="gift" size={32} color={COLORS.accent} />
          <Text style={styles.featureTitle}>Earn Points</Text>
          <Text style={styles.featureSubtitle}>Get rewarded for every meal</Text>
        </View>
        <View style={styles.featureCard}>
          <Icon name="star" size={32} color={COLORS.warning} />
          <Text style={styles.featureTitle}>Exclusive Deals</Text>
          <Text style={styles.featureSubtitle}>Access member-only offers</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon name="restaurant" size={24} color={COLORS.accent} />
          <Text style={styles.logo}>FoodiDeals</Text>
        </View>
        
        <View style={styles.headerCenter}>
          <TouchableOpacity style={styles.locationButton} onPress={handleLocationPress}>
            <Icon name="location" size={16} color={COLORS.textSecondary} />
            <Text style={styles.locationText}>Select Location</Text>
            <Icon name="chevron-down" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Location Prompt */}
        {renderLocationPrompt()}

        {/* Join Banner */}
        <View style={styles.joinBanner}>
          <View style={styles.joinBannerContent}>
            <Icon name="star" size={24} color={COLORS.warning} />
            <Text style={styles.joinBannerTitle}>Join FoodiDeals to unlock all features</Text>
            <Text style={styles.joinBannerSubtitle}>
              Claim offers, earn points, and save money on every meal
            </Text>
          </View>
          <UberButton
            title="Sign Up Free"
            onPress={() => navigation.navigate('Welcome')}
            style={styles.joinButton}
            size="medium"
          />
        </View>

        {/* Sample Offers */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trending Offers Near You</Text>
          <Text style={styles.sectionSubtitle}>Sign up to claim these deals</Text>
          
          <FlatList
            data={sampleOffers}
            renderItem={renderOfferCard}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.offersContainer}
          />
        </View>

        {/* What's New */}
        {renderWhatIsNew()}
      </ScrollView>

      {/* Bottom Navigation (Guest Mode) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={[styles.navItem, styles.navItemActive]}>
          <Icon name="home" size={24} color={COLORS.primary} />
          <Text style={[styles.navText, styles.navTextActive]}>Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navItem} onPress={handleSearchPress}>
          <View style={styles.lockedNavItem}>
            <Icon name="search" size={24} color={COLORS.textTertiary} />
            <Icon name="lock-closed" size={12} color={COLORS.textTertiary} style={styles.lockIcon} />
          </View>
          <Text style={styles.navText}>Search</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navItem} onPress={() => showAuthPrompt('access your profile')}>
          <View style={styles.lockedNavItem}>
            <Icon name="person" size={24} color={COLORS.textTertiary} />
            <Icon name="lock-closed" size={12} color={COLORS.textTertiary} style={styles.lockIcon} />
          </View>
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navItem} onPress={() => showAuthPrompt('view notifications')}>
          <View style={styles.lockedNavItem}>
            <Icon name="notifications" size={24} color={COLORS.textTertiary} />
            <Icon name="lock-closed" size={12} color={COLORS.textTertiary} style={styles.lockIcon} />
          </View>
          <Text style={styles.navText}>Activity</Text>
        </TouchableOpacity>
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('Welcome')}
      >
        <Icon name="add" size={24} color={COLORS.textInverse} />
      </TouchableOpacity>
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
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  logo: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginLeft: SPACING.sm,
  },
  
  headerCenter: {
    flex: 2,
    alignItems: 'center',
  },
  
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: RADIUS.full,
  },
  
  locationText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.sm,
  },
  
  loginButton: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.base,
  },
  
  loginButtonText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textInverse,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingBottom: 100, // Account for bottom nav + FAB
  },
  
  locationPromptCard: {
    backgroundColor: COLORS.background,
    margin: SPACING.base,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    ...SHADOWS.base,
  },
  
  locationPromptContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  locationPromptText: {
    flex: 1,
    marginLeft: SPACING.base,
  },
  
  locationPromptTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  locationPromptSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  locationPromptActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  locationEnableButton: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.base,
  },
  
  locationEnableText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textInverse,
  },
  
  locationSkipButton: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  
  locationSkipText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  joinBanner: {
    backgroundColor: COLORS.backgroundSecondary,
    margin: SPACING.base,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  
  joinBannerContent: {
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  joinBannerTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  
  joinBannerSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  
  joinButton: {
    minWidth: 150,
  },
  
  section: {
    padding: SPACING.base,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  sectionSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.base,
  },
  
  offersContainer: {
    paddingTop: SPACING.sm,
  },
  
  offerCardContainer: {
    position: 'relative',
    marginBottom: SPACING.base,
  },
  
  sampleCard: {
    opacity: 0.8,
  },
  
  loginOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  overlayContent: {
    alignItems: 'center',
  },
  
  overlayText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textInverse,
    marginTop: SPACING.sm,
  },
  
  featureGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  featureCard: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
    ...SHADOWS.base,
  },
  
  featureTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  
  featureSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  
  navItemActive: {
    // Active state styles
  },
  
  lockedNavItem: {
    position: 'relative',
  },
  
  lockIcon: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.background,
    borderRadius: 6,
  },
  
  navText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
  },
  
  navTextActive: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  
  fab: {
    position: 'absolute',
    bottom: 100,
    right: SPACING.base,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
});

export default GuestHomeScreen;
