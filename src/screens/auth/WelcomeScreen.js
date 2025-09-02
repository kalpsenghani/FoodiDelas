import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Animated
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberButton from '../../components/common/UberButton';
import UberHeader from '../../components/common/UberHeader';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const { width } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const previewSlides = [
    {
      id: 1,
      icon: 'location',
      title: 'Find Nearby Deals',
      subtitle: 'Discover offers from restaurants in your area',
      color: COLORS.secondary,
    },
    {
      id: 2,
      icon: 'gift',
      title: 'Earn Rewards',
      subtitle: 'Get points for every offer you claim',
      color: COLORS.accent,
    },
    {
      id: 3,
      icon: 'card',
      title: 'Save Money',
      subtitle: 'Redeem points for free meals and discounts',
      color: COLORS.success,
    },
  ];

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Auto-slide preview carousel
    const interval = setInterval(() => {
      setCurrentSlide((prev) => {
        const nextSlide = (prev + 1) % previewSlides.length;
        scrollViewRef.current?.scrollTo({
          x: nextSlide * width * 0.8,
          animated: true,
        });
        return nextSlide;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [fadeAnim]);

  const renderPreviewSlide = (slide) => (
    <View key={slide.id} style={styles.previewSlide}>
      <View style={[styles.previewIcon, { backgroundColor: slide.color }]}>
        <Icon name={slide.icon} size={32} color={COLORS.textInverse} />
      </View>
      <Text style={styles.previewTitle}>{slide.title}</Text>
      <Text style={styles.previewSubtitle}>{slide.subtitle}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <UberHeader
        title="Welcome"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Logo and Welcome */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Icon name="restaurant" size={48} color={COLORS.accent} />
            </View>
            <Text style={styles.welcomeTitle}>Welcome to FoodiDeals</Text>
            <Text style={styles.welcomeSubtitle}>
              Join thousands saving on delicious meals every day
            </Text>
          </View>

          {/* App Preview Carousel */}
          <View style={styles.carouselContainer}>
            <Text style={styles.carouselTitle}>What you'll get:</Text>
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              style={styles.carousel}
              contentContainerStyle={styles.carouselContent}
            >
              {previewSlides.map(renderPreviewSlide)}
            </ScrollView>
            
            {/* Carousel Indicators */}
            <View style={styles.indicators}>
              {previewSlides.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicator,
                    index === currentSlide && styles.indicatorActive
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Benefits List */}
          <View style={styles.benefits}>
            <BenefitItem 
              icon="flash" 
              text="Instant notifications for new deals" 
              color={COLORS.warning}
            />
            <BenefitItem 
              icon="star" 
              text="Exclusive member-only offers" 
              color={COLORS.accent}
            />
            <BenefitItem 
              icon="shield-checkmark" 
              text="Secure and trusted by 50,000+ users" 
              color={COLORS.success}
            />
          </View>
        </Animated.View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <UberButton
          title="Create Account"
          onPress={() => navigation.navigate('Register')}
          style={styles.primaryButton}
        />
        
        <UberButton
          title="Sign In"
          variant="secondary"
          onPress={() => navigation.navigate('Login')}
          style={styles.secondaryButton}
        />
        
        <UberButton
          title="Continue with Google"
          variant="secondary"
          onPress={() => {
            // Handle Google sign in
            console.log('Google sign in');
          }}
          icon={<Icon name="logo-google" size={20} color={COLORS.textPrimary} />}
          style={styles.socialButton}
        />
        
        <TouchableOpacity 
          style={styles.guestButton}
          onPress={() => navigation.navigate('GuestHome')}
        >
          <Text style={styles.guestButtonText}>Continue as Guest</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const BenefitItem = ({ icon, text, color }) => (
  <View style={styles.benefitItem}>
    <View style={[styles.benefitIcon, { backgroundColor: color }]}>
      <Icon name={icon} size={16} color={COLORS.textInverse} />
    </View>
    <Text style={styles.benefitText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  scrollContent: {
    flexGrow: 1,
  },
  
  content: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  
  header: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.base,
  },
  
  welcomeTitle: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  
  welcomeSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
  },
  
  carouselContainer: {
    marginBottom: SPACING.xl,
  },
  
  carouselTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.base,
  },
  
  carousel: {
    height: 180,
  },
  
  carouselContent: {
    paddingHorizontal: SPACING.sm,
  },
  
  previewSlide: {
    width: width * 0.7,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
    marginHorizontal: SPACING.sm,
    ...SHADOWS.base,
  },
  
  previewIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  previewTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  
  previewSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.sm,
  },
  
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.base,
  },
  
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.xs,
  },
  
  indicatorActive: {
    backgroundColor: COLORS.primary,
    width: 24,
  },
  
  benefits: {
    marginBottom: SPACING.xl,
  },
  
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  benefitIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.base,
  },
  
  benefitText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textPrimary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  actions: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
    paddingTop: SPACING.base,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  
  primaryButton: {
    marginBottom: SPACING.base,
  },
  
  secondaryButton: {
    marginBottom: SPACING.base,
  },
  
  socialButton: {
    marginBottom: SPACING.lg,
  },
  
  guestButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  
  guestButtonText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
});

export default WelcomeScreen;
