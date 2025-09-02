import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  Image,
  StatusBar,
  Alert
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberButton from '../../components/common/UberButton';
import UberHeader from '../../components/common/UberHeader';
import CountdownTimer from '../../components/common/CountdownTimer';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const ClaimConfirmationScreen = ({ navigation, route }) => {
  const { offer } = route.params || {};
  const [loading, setLoading] = useState(false);
  
  // Points to be earned for this offer
  const pointsToEarn = 100;

  const handleConfirmClaim = async () => {
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      // Navigate to redemption code screen
      navigation.replace('RedemptionCode', { 
        offer,
        redemptionCode: generateRedemptionCode(),
        pointsEarned: pointsToEarn
      });
    }, 2000);
  };

  const generateRedemptionCode = () => {
    return {
      qrCode: 'QR_CODE_DATA_' + Date.now(),
      alphanumeric: 'FD' + Math.random().toString(36).substr(2, 8).toUpperCase(),
      expiresAt: offer.expiresAt
    };
  };

  if (!offer) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Offer not found</Text>
          <UberButton
            title="Go Back"
            onPress={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <UberHeader
        title="Confirm Claim"
        onLeftPress={() => navigation.goBack()}
      />

      <View style={styles.content}>
        {/* Offer Summary Card */}
        <View style={styles.offerSummaryCard}>
          <Image 
            source={{ uri: offer.restaurant.image || 'https://via.placeholder.com/400x200' }} 
            style={styles.offerImage}
          />
          
          <View style={styles.offerDetails}>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{offer.discount}</Text>
            </View>
            
            <Text style={styles.offerTitle}>{offer.title}</Text>
            <Text style={styles.restaurantName}>{offer.restaurant.name}</Text>
            
            <View style={styles.locationRow}>
              <Icon name="location" size={14} color={COLORS.textSecondary} />
              <Text style={styles.locationText}>{offer.restaurant.distance}km away</Text>
            </View>
            
            <View style={styles.timerRow}>
              <Icon name="time" size={14} color={COLORS.error} />
              <CountdownTimer expiresAt={new Date(offer.expiresAt)} />
            </View>
          </View>
        </View>

        {/* Confirmation Message */}
        <View style={styles.confirmationCard}>
          <View style={styles.confirmationHeader}>
            <Icon name="checkmark-circle" size={32} color={COLORS.success} />
            <Text style={styles.confirmationTitle}>Ready to Claim?</Text>
          </View>
          
          <Text style={styles.confirmationMessage}>
            You're about to claim this exclusive offer. Once claimed, you'll receive a unique code to show at the restaurant.
          </Text>
          
          {/* Points Highlight */}
          <View style={styles.pointsHighlight}>
            <Icon name="gift" size={24} color={COLORS.warning} />
            <View style={styles.pointsContent}>
              <Text style={styles.pointsTitle}>You'll earn</Text>
              <Text style={styles.pointsAmount}>{pointsToEarn} points</Text>
            </View>
          </View>
        </View>

        {/* Terms Reminder */}
        <View style={styles.termsReminder}>
          <Icon name="information-circle" size={20} color={COLORS.secondary} />
          <Text style={styles.termsText}>
            By claiming this offer, you agree to the terms and conditions. 
            This offer is valid for dine-in only and cannot be combined with other promotions.
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <UberButton
          title="Confirm & Get Code"
          onPress={handleConfirmClaim}
          loading={loading}
          style={styles.confirmButton}
          icon={<Icon name="gift" size={20} color={COLORS.textInverse} />}
        />
        
        <UberButton
          title="Cancel"
          variant="secondary"
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  content: {
    flex: 1,
    padding: SPACING.base,
  },
  
  offerSummaryCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.base,
  },
  
  offerImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  
  offerDetails: {
    padding: SPACING.base,
    position: 'relative',
  },
  
  discountBadge: {
    position: 'absolute',
    top: -90,
    right: SPACING.base,
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  
  discountText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textInverse,
  },
  
  offerTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  restaurantName: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  
  locationText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  confirmationCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.base,
  },
  
  confirmationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  confirmationTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginLeft: SPACING.md,
  },
  
  confirmationMessage: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
    marginBottom: SPACING.lg,
  },
  
  pointsHighlight: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
  },
  
  pointsContent: {
    marginLeft: SPACING.md,
  },
  
  pointsTitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  pointsAmount: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.warning,
  },
  
  termsReminder: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.lg,
  },
  
  termsText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.sm,
    marginLeft: SPACING.md,
  },
  
  actionSection: {
    padding: SPACING.base,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  
  confirmButton: {
    marginBottom: SPACING.base,
  },
  
  cancelButton: {
    // Cancel button styles
  },
  
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  
  errorText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
});

export default ClaimConfirmationScreen;
