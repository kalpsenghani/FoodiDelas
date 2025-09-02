import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../contexts/AuthContext';

// New Screens
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import GuestHomeScreen from '../screens/guest/GuestHomeScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LocationPermissionScreen from '../screens/auth/LocationPermissionScreen';

// Auth Screens
import EnhancedLoginScreen from '../screens/auth/EnhancedLoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Main App Screens
import HomeScreen from '../screens/home/HomeScreen';
import EnhancedHomeScreen from '../screens/home/EnhancedHomeScreen';
import SearchScreen from '../screens/home/SearchScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import NotificationsScreen from '../screens/profile/NotificationsScreen';

// Detail Screens
import OfferDetailScreen from '../screens/offers/OfferDetailScreen';
import RestaurantDetailScreen from '../screens/restaurant/RestaurantDetailScreen';
import RestaurantProfileScreen from '../screens/restaurant/RestaurantProfileScreen';
import PointsRewardsScreen from '../screens/profile/PointsRewardsScreen';
import OrdersScreen from '../screens/profile/OrdersScreen';

// Redemption Flow Screens
import ClaimConfirmationScreen from '../screens/offers/ClaimConfirmationScreen';
import RedemptionCodeScreen from '../screens/offers/RedemptionCodeScreen';
import PostRedemptionScreen from '../screens/offers/PostRedemptionScreen';

// Additional Screens
import FavoritesScreen from '../screens/profile/FavoritesScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import MapViewScreen from '../screens/map/MapViewScreen';

// Services
import AuthService from '../services/AuthService';
import { COLORS } from '../constants/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Root Stack Navigator (includes splash, onboarding, guest, auth)
const RootStack = () => (
  <Stack.Navigator
    initialRouteName="Splash"
    screenOptions={{
      headerShown: false,
    }}
  >
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="Onboarding" component={OnboardingScreen} />
    <Stack.Screen name="GuestHome" component={GuestHomeScreen} />
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Login" component={EnhancedLoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    <Stack.Screen name="LocationPermission" component={LocationPermissionScreen} />
    <Stack.Screen name="MainTabs" component={MainTabs} />
    <Stack.Screen name="OfferDetail" component={OfferDetailScreen} />
    <Stack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} />
    <Stack.Screen name="RestaurantProfile" component={RestaurantProfileScreen} />
    <Stack.Screen name="PointsRewards" component={PointsRewardsScreen} />
    <Stack.Screen name="Orders" component={OrdersScreen} />
    <Stack.Screen name="ClaimConfirmation" component={ClaimConfirmationScreen} />
    <Stack.Screen name="RedemptionCode" component={RedemptionCodeScreen} />
    <Stack.Screen name="PostRedemption" component={PostRedemptionScreen} />
    <Stack.Screen name="Favorites" component={FavoritesScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="MapView" component={MapViewScreen} />
  </Stack.Navigator>
);

// Main Tab Navigator
const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;

        if (route.name === 'Home') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Search') {
          iconName = focused ? 'search' : 'search-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'person' : 'person-outline';
        } else if (route.name === 'Notifications') {
          iconName = focused ? 'notifications' : 'notifications-outline';
        }

        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#000000',
      tabBarInactiveTintColor: '#8A8A8A',
      tabBarStyle: {
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#EEEEEE',
        paddingBottom: 16, // Increased for iPhone home bar
        paddingTop: 8,
        height: 80, // Increased height to accommodate iPhone home bar
      },
      tabBarLabelStyle: {
        fontSize: 12,
        fontWeight: '500',
        marginTop: 4,
      },
      headerShown: false,
    })}
  >
    <Tab.Screen 
      name="Home" 
      component={EnhancedHomeScreen}
      options={{ 
        title: 'Home',
        tabBarLabel: 'Home'
      }}
    />
    <Tab.Screen 
      name="Search" 
      component={SearchScreen}
      options={{ 
        title: 'Search',
        tabBarLabel: 'Search'
      }}
    />
    <Tab.Screen 
      name="Notifications" 
      component={NotificationsScreen}
      options={{ 
        title: 'Activity',
        tabBarLabel: 'Activity'
      }}
    />
    <Tab.Screen 
      name="Profile" 
      component={ProfileScreen}
      options={{ 
        title: 'Account',
        tabBarLabel: 'Account'
      }}
    />
  </Tab.Navigator>
);

// Navigation helper functions
const checkFirstLaunch = async () => {
  try {
    const hasLaunched = await AsyncStorage.getItem('hasLaunched');
    return hasLaunched === null;
  } catch (error) {
    return true;
  }
};

// Loading Screen Component
const LoadingScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <ActivityIndicator size="large" color="#FF6B35" />
  </View>
);

// Main App Navigator with Enhanced Flow
const AppNavigator = () => {
  return (
    <NavigationContainer>
      <RootStack />
    </NavigationContainer>
  );
};

export default AppNavigator;
