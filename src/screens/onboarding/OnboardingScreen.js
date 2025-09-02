import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Animated,
  StatusBar
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberButton from '../../components/common/UberButton';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS } from '../../constants/theme';

const { width } = Dimensions.get('window');

const OnboardingScreen = ({ navigation }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const slides = [
    {
      id: 1,
      icon: 'phone-portrait',
      title: 'Discover Amazing Food Deals',
      subtitle: 'Find real-time offers from restaurants near you',
      color: COLORS.secondary,
    },
    {
      id: 2,
      icon: 'gift',
      title: 'Earn Points While You Eat',
      subtitle: 'Get rewarded for trying new places and sharing experiences',
      color: COLORS.accent,
    },
    {
      id: 3,
      icon: 'wallet',
      title: 'Save on Every Meal',
      subtitle: 'Turn every dining experience into a great deal',
      color: COLORS.success,
    },
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      const nextSlide = currentSlide + 1;
      setCurrentSlide(nextSlide);
      scrollViewRef.current?.scrollTo({
        x: nextSlide * width,
        animated: true,
      });
      animateProgress(nextSlide);
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = () => {
    navigation.navigate('GuestHome');
  };

  const animateProgress = (slideIndex) => {
    Animated.timing(progressAnim, {
      toValue: slideIndex,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const onScrollEnd = (event) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentSlide(slideIndex);
    animateProgress(slideIndex);
  };

  const renderSlide = (slide, index) => (
    <View key={slide.id} style={styles.slide}>
      <View style={styles.illustrationContainer}>
        <View style={[styles.iconCircle, { backgroundColor: slide.color }]}>
          <Icon name={slide.icon} size={80} color={COLORS.textInverse} />
        </View>
        
        {/* Decorative elements */}
        <View style={styles.decorativeElements}>
          <View style={[styles.floatingIcon, styles.floatingIcon1]}>
            <Icon name="restaurant" size={20} color={slide.color} />
          </View>
          <View style={[styles.floatingIcon, styles.floatingIcon2]}>
            <Icon name="star" size={16} color={COLORS.warning} />
          </View>
          <View style={[styles.floatingIcon, styles.floatingIcon3]}>
            <Icon name="heart" size={18} color={COLORS.error} />
          </View>
        </View>
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
      </View>
    </View>
  );

  const renderProgressDots = () => (
    <View style={styles.progressContainer}>
      {slides.map((_, index) => (
        <View key={index} style={styles.progressDotContainer}>
          <View 
            style={[
              styles.progressDot,
              index <= currentSlide && styles.progressDotActive
            ]}
          />
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft} />
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slides */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        scrollEventThrottle={16}
      >
        {slides.map((slide, index) => renderSlide(slide, index))}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {renderProgressDots()}
        
        <UberButton
          title={currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
          style={styles.nextButton}
          icon={
            currentSlide === slides.length - 1 ? (
              <Icon name="arrow-forward" size={20} color={COLORS.textInverse} />
            ) : null
          }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
  },
  
  headerLeft: {
    width: 60, // Balance the skip button
  },
  
  skipButton: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
  },
  
  skipText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  slide: {
    width: width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING['2xl'],
  },
  
  illustrationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: SPACING['2xl'],
  },
  
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  
  decorativeElements: {
    position: 'absolute',
    width: 250,
    height: 250,
  },
  
  floatingIcon: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  
  floatingIcon1: {
    top: 20,
    right: 30,
  },
  
  floatingIcon2: {
    bottom: 40,
    left: 20,
  },
  
  floatingIcon3: {
    top: 60,
    left: 10,
  },
  
  textContainer: {
    alignItems: 'center',
    paddingBottom: SPACING['3xl'],
  },
  
  title: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.base,
    lineHeight: TYPOGRAPHY.lineHeight.tight * TYPOGRAPHY.fontSize['3xl'],
  },
  
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.lg,
    paddingHorizontal: SPACING.base,
  },
  
  footer: {
    paddingHorizontal: SPACING['2xl'],
    paddingBottom: SPACING['2xl'],
    alignItems: 'center',
  },
  
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING['2xl'],
  },
  
  progressDotContainer: {
    marginHorizontal: SPACING.xs,
  },
  
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  
  progressDotActive: {
    backgroundColor: COLORS.primary,
    width: 24,
    borderRadius: 4,
  },
  
  nextButton: {
    minWidth: 200,
  },
});

export default OnboardingScreen;
