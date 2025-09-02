import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  StatusBar,
  Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES } from '../constants/theme';
import { auth } from '../services/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

const SplashScreen = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const [isCheckingAuth, setIsCheckingAuth] = useState(false);

  useEffect(() => {
    console.log('SplashScreen mounted - starting animations');
    
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    // Check authentication state and navigate accordingly
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user ? 'User logged in' : 'No user');
      setIsCheckingAuth(true);
      
      try {
        const hasLaunched = await AsyncStorage.getItem('hasLaunched');
        console.log('hasLaunched value:', hasLaunched);
        
        if (hasLaunched === null || hasLaunched === 'false') {
          // First time user
          console.log('First time user - navigating to Onboarding');
          await AsyncStorage.setItem('hasLaunched', 'true');
          navigation.replace('Onboarding');
        } else if (user) {
          // User is authenticated
          console.log('Authenticated user - navigating to MainTabs');
          navigation.replace('MainTabs');
        } else {
          // Returning user but not authenticated
          console.log('Returning user but not authenticated - navigating to Welcome');
          navigation.replace('Welcome');
        }
      } catch (error) {
        console.error('Navigation error:', error);
        console.log('Error occurred - navigating to Onboarding as fallback');
        navigation.replace('Onboarding');
      }
      
      // Unsubscribe after first auth state check
      unsubscribe();
    });

    // Fallback timer in case Firebase auth takes too long
    const fallbackTimer = setTimeout(async () => {
      if (!isCheckingAuth) {
        console.log('Fallback timer fired - checking auth state manually');
        try {
          const hasLaunched = await AsyncStorage.getItem('hasLaunched');
          if (hasLaunched === null || hasLaunched === 'false') {
            navigation.replace('Onboarding');
          } else {
            navigation.replace('Welcome');
          }
        } catch (error) {
          console.error('Fallback navigation error:', error);
          navigation.replace('Onboarding');
        }
      }
    }, 5000); // 5 second fallback

    // Cleanup
    return () => {
      console.log('SplashScreen unmounting');
      clearTimeout(fallbackTimer);
    };
  }, [fadeAnim, scaleAnim, slideAnim, navigation]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      
      {/* Background Gradient Effect */}
      <View style={styles.backgroundGradient} />
      
      {/* Main Content */}
      <View style={styles.content}>
        {/* Logo Section */}
        <Animated.View 
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <View style={styles.logoCircle}>
            <Icon name="restaurant" size={64} color={COLORS.accent} />
          </View>
          
          <Text style={styles.appName}>FoodiDeals</Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.View 
          style={[
            styles.taglineContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={styles.tagline}>Discover. Dine. Earn.</Text>
        </Animated.View>

        {/* Loading Animation */}
        <Animated.View 
          style={[
            styles.loadingContainer,
            {
              opacity: fadeAnim,
            }
          ]}
        >
          <Icon name="ellipsis-horizontal" size={24} color={COLORS.textInverse} />
        </Animated.View>
      </View>

      {/* Footer */}
      <Animated.View 
        style={[
          styles.footer,
          {
            opacity: fadeAnim,
          }
        ]}
      >
        <Text style={styles.versionText}>Version 1.0.0</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.primary,
    opacity: 0.9,
  },
  
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING['2xl'],
  },
  
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING['3xl'],
  },
  
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  
  appName: {
    fontSize: TYPOGRAPHY.fontSize['4xl'],
    fontWeight: TYPOGRAPHY.fontWeight.black,
    color: COLORS.textInverse,
    textAlign: 'center',
    letterSpacing: 1,
  },
  
  taglineContainer: {
    marginBottom: SPACING['4xl'],
  },
  
  tagline: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textInverse,
    textAlign: 'center',
    opacity: 0.9,
    letterSpacing: 0.5,
  },
  
  loadingContainer: {
    marginTop: SPACING['2xl'],
  },
  
  footer: {
    position: 'absolute',
    bottom: SPACING['3xl'],
    alignItems: 'center',
  },
  
  versionText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textInverse,
    opacity: 0.7,
  },
});

export default SplashScreen;
