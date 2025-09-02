import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  StatusBar,
  Alert,
  Share,
  Animated
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberButton from '../../components/common/UberButton';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS } from '../../constants/theme';

const PostRedemptionScreen = ({ navigation, route }) => {
  const { offer, pointsEarned } = route.params || {};
  const [rating, setRating] = useState(0);
  const [hasRated, setHasRated] = useState(false);
  const pointsAnim = useRef(new Animated.Value(0)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate points earned
    Animated.sequence([
      Animated.delay(500),
      Animated.spring(pointsAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Confetti animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(confettiAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(confettiAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pointsAnim, confettiAnim]);

  const handleRating = (selectedRating) => {
    setRating(selectedRating);
    setHasRated(true);
    
    // Show feedback based on rating
    if (selectedRating >= 4) {
      Alert.alert("Thank you!", "We're glad you enjoyed your experience!");
    } else if (selectedRating >= 2) {
      Alert.alert("Thanks for your feedback", "We'll work with the restaurant to improve.");
    } else {
      Alert.alert("We're sorry", "Please let us know how we can make this better.");
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `I just saved money at ${offer.restaurant.name} using FoodiDeals! ${offer.title} - Download the app to find amazing deals near you!`,
        title: 'Check out this deal!',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleFindMoreDeals = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs' }],
    });
  };

  const renderConfetti = () => {
    const confettiPieces = Array.from({ length: 20 }, (_, i) => {
      const translateY = confettiAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-50, 600],
      });
      
      const translateX = confettiAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [Math.random() * 400 - 200, Math.random() * 400 - 200],
      });

      const rotate = confettiAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
      });

      return (
        <Animated.View
          key={i}
          style={[
            styles.confettiPiece,
            {
              backgroundColor: i % 3 === 0 ? COLORS.accent : i % 3 === 1 ? COLORS.warning : COLORS.success,
              transform: [
                { translateX },
                { translateY },
                { rotate },
              ],
            },
          ]}
        />
      );
    });

    return <View style={styles.confettiContainer}>{confettiPieces}</View>;
  };

  const renderStars = () => (
    <View style={styles.starsContainer}>
      <Text style={styles.ratingTitle}>Rate Your Experience</Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => handleRating(star)}
            style={styles.star}
          >
            <Icon
              name={star <= rating ? "star" : "star-outline"}
              size={40}
              color={star <= rating ? COLORS.warning : COLORS.border}
            />
          </TouchableOpacity>
        ))}
      </View>
      {hasRated && (
        <Text style={styles.ratingFeedback}>
          {rating >= 4 ? "Excellent! 🎉" : rating >= 3 ? "Good! 👍" : rating >= 2 ? "Okay 👌" : "We can do better 😔"}
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      {renderConfetti()}

      <View style={styles.content}>
        {/* Success Header */}
        <View style={styles.successHeader}>
          <View style={styles.celebrationIcon}>
            <Icon name="restaurant" size={48} color={COLORS.accent} />
          </View>
          <Text style={styles.successTitle}>Enjoy Your Meal! 🎉</Text>
          <Text style={styles.successSubtitle}>
            Hope you had a great experience at {offer.restaurant.name}
          </Text>
        </View>

        {/* Points Earned Animation */}
        <Animated.View 
          style={[
            styles.pointsSection,
            {
              transform: [
                { 
                  scale: pointsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1],
                  })
                }
              ],
              opacity: pointsAnim,
            }
          ]}
        >
          <View style={styles.pointsCircle}>
            <Icon name="gift" size={32} color={COLORS.warning} />
            <Text style={styles.pointsEarnedText}>+{pointsEarned}</Text>
            <Text style={styles.pointsLabel}>Points Earned!</Text>
          </View>
          
          <Text style={styles.pointsDescription}>
            You've earned {pointsEarned} points for using this offer! 
            Keep collecting points to unlock more rewards.
          </Text>
        </Animated.View>

        {/* Rating Section */}
        {renderStars()}

        {/* Social Sharing */}
        <View style={styles.sharingSection}>
          <Text style={styles.sharingTitle}>Share Your Experience</Text>
          <Text style={styles.sharingSubtitle}>
            Let your friends know about this great deal!
          </Text>
          
          <View style={styles.socialButtons}>
            <TouchableOpacity style={styles.socialButton} onPress={handleShare}>
              <Icon name="share-social" size={24} color={COLORS.secondary} />
              <Text style={styles.socialButtonText}>Share Deal</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert("Coming Soon", "Photo sharing feature coming soon!")}>
              <Icon name="camera" size={24} color={COLORS.accent} />
              <Text style={styles.socialButtonText}>Share Photo</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Achievement Badge (Random) */}
        {Math.random() > 0.5 && (
          <View style={styles.achievementSection}>
            <View style={styles.achievementBadge}>
              <Icon name="trophy" size={24} color={COLORS.warning} />
              <Text style={styles.achievementText}>Achievement Unlocked!</Text>
            </View>
            <Text style={styles.achievementTitle}>Food Explorer</Text>
            <Text style={styles.achievementSubtitle}>
              You've tried 5 different restaurants this month!
            </Text>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.statsTitle}>Your Impact</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>$127</Text>
              <Text style={styles.statLabel}>Total Saved</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>23</Text>
              <Text style={styles.statLabel}>Offers Used</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>15</Text>
              <Text style={styles.statLabel}>Restaurants Tried</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Action Button */}
      <View style={styles.actionSection}>
        <UberButton
          title="Find More Deals"
          onPress={handleFindMoreDeals}
          style={styles.findMoreButton}
          icon={<Icon name="search" size={20} color={COLORS.textInverse} />}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    pointerEvents: 'none',
  },
  
  confettiPiece: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  
  content: {
    flex: 1,
    padding: SPACING.base,
    zIndex: 2,
  },
  
  successHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    marginTop: SPACING.lg,
  },
  
  celebrationIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  successTitle: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  
  successSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.base,
  },
  
  pointsSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  
  pointsCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  pointsEarnedText: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.warning,
    marginTop: SPACING.xs,
  },
  
  pointsLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  pointsDescription: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.base,
  },
  
  starsContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  
  ratingTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.base,
  },
  
  stars: {
    flexDirection: 'row',
    marginBottom: SPACING.base,
  },
  
  star: {
    marginHorizontal: SPACING.xs,
  },
  
  ratingFeedback: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  sharingSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  
  sharingTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  
  sharingSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.base,
  },
  
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  
  socialButton: {
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.base,
    borderRadius: RADIUS.md,
    marginHorizontal: SPACING.sm,
    minWidth: 100,
  },
  
  socialButtonText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  achievementSection: {
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
  },
  
  achievementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  
  achievementText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.warning,
    marginLeft: SPACING.sm,
  },
  
  achievementTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  achievementSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  
  statsSection: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    marginBottom: SPACING.base,
  },
  
  statsTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.base,
  },
  
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statNumber: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.accent,
  },
  
  statLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  
  actionSection: {
    padding: SPACING.base,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  
  findMoreButton: {
    backgroundColor: COLORS.accent,
  },
});

export default PostRedemptionScreen;
