import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  StatusBar,
  Alert,
  Linking,
  Clipboard,
  Animated
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import Icon from 'react-native-vector-icons/Ionicons';
import UberButton from '../../components/common/UberButton';
import UberHeader from '../../components/common/UberHeader';
import CountdownTimer from '../../components/common/CountdownTimer';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const RedemptionCodeScreen = ({ navigation, route }) => {
  const { offer, redemptionCode, pointsEarned } = route.params || {};
  const [isUsed, setIsUsed] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    // Pulse animation for QR code
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    
    if (!isUsed) {
      pulse.start();
    } else {
      pulse.stop();
    }

    return () => pulse.stop();
  }, [isUsed, pulseAnim]);

  const handleCopyCode = async () => {
    await Clipboard.setString(redemptionCode.alphanumeric);
    Alert.alert("Copied!", "Redemption code copied to clipboard");
  };

  const handleGetDirections = () => {
    const address = encodeURIComponent(offer.restaurant.address || "123 Queen Street West, Toronto");
    Linking.openURL(`https://maps.google.com/maps?daddr=${address}`);
  };

  const handleMarkAsUsed = () => {
    Alert.alert(
      "Mark as Used",
      "Have you used this offer at the restaurant?",
      [
        { text: "No, Not Yet", style: "cancel" },
        { 
          text: "Yes, I Used It", 
          onPress: () => {
            setIsUsed(true);
            // Navigate to post-redemption screen after a delay
            setTimeout(() => {
              navigation.replace('PostRedemption', { 
                offer, 
                pointsEarned,
                redemptionCode 
              });
            }, 1000);
          }
        }
      ]
    );
  };

  const handleNeedHelp = () => {
    Alert.alert(
      "Need Help?",
      "How can we assist you with this offer?",
      [
        { text: "Contact Restaurant", onPress: () => Linking.openURL(`tel:${offer.restaurant.phone || '+1-416-555-0123'}`) },
        { text: "Contact Support", onPress: () => Alert.alert("Support", "Our support team will contact you shortly") },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  if (!offer || !redemptionCode) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Redemption code not found</Text>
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
        title="Your Offer Code"
        showBackButton={false}
        rightIcon={<Icon name="help-circle-outline" size={24} color={COLORS.textPrimary} />}
        onRightPress={handleNeedHelp}
      />

      <View style={styles.content}>
        {/* Success Message */}
        <View style={styles.successHeader}>
          <View style={styles.successIconContainer}>
            <Icon name="checkmark-circle" size={48} color={COLORS.success} />
          </View>
          <Text style={styles.successTitle}>Offer Claimed!</Text>
          <Text style={styles.successSubtitle}>
            Show this code to restaurant staff to redeem your offer
          </Text>
        </View>

        {/* QR Code Section */}
        <View style={styles.qrSection}>
          <Animated.View 
            style={[
              styles.qrContainer,
              { transform: [{ scale: pulseAnim }] },
              isUsed && styles.qrContainerUsed
            ]}
          >
            <QRCode
              value={redemptionCode.qrCode}
              size={180}
              color={isUsed ? COLORS.textTertiary : COLORS.textPrimary}
              backgroundColor={COLORS.background}
            />
            
            {isUsed && (
              <View style={styles.usedOverlay}>
                <Icon name="checkmark-circle" size={48} color={COLORS.success} />
                <Text style={styles.usedText}>USED</Text>
              </View>
            )}
          </Animated.View>
          
          {/* Alphanumeric Code */}
          <TouchableOpacity 
            style={styles.alphanumericContainer}
            onPress={handleCopyCode}
          >
            <Text style={styles.alphanumericCode}>{redemptionCode.alphanumeric}</Text>
            <Icon name="copy-outline" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
          
          <Text style={styles.codeInstructions}>
            Tap the code above to copy it to your clipboard
          </Text>
        </View>

        {/* Offer Details */}
        <View style={styles.offerDetailsCard}>
          <Text style={styles.offerTitle}>{offer.title}</Text>
          <Text style={styles.restaurantName}>{offer.restaurant.name}</Text>
          
          <View style={styles.offerInfoRow}>
            <Icon name="location" size={16} color={COLORS.textSecondary} />
            <Text style={styles.offerInfoText}>
              123 Queen Street West, Toronto, ON
            </Text>
          </View>
          
          <View style={styles.offerInfoRow}>
            <Icon name="call" size={16} color={COLORS.textSecondary} />
            <Text style={styles.offerInfoText}>+1 (416) 555-0123</Text>
          </View>
          
          <View style={styles.timerContainer}>
            <Icon name="time" size={16} color={COLORS.error} />
            <CountdownTimer expiresAt={new Date(redemptionCode.expiresAt)} />
          </View>
        </View>

        {/* Points Earned */}
        <View style={styles.pointsCard}>
          <Icon name="gift" size={24} color={COLORS.warning} />
          <View style={styles.pointsContent}>
            <Text style={styles.pointsLabel}>Points Earned</Text>
            <Text style={styles.pointsAmount}>+{pointsEarned}</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <UberButton
          title="Get Directions"
          variant="secondary"
          onPress={handleGetDirections}
          style={styles.directionsButton}
          icon={<Icon name="navigate" size={20} color={COLORS.textPrimary} />}
        />
        
        {!isUsed ? (
          <UberButton
            title="Mark as Used"
            onPress={handleMarkAsUsed}
            style={styles.markUsedButton}
            icon={<Icon name="checkmark" size={20} color={COLORS.textInverse} />}
          />
        ) : (
          <UberButton
            title="Find More Deals"
            onPress={() => navigation.navigate('Home')}
            style={styles.findMoreButton}
            icon={<Icon name="search" size={20} color={COLORS.textInverse} />}
          />
        )}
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
  
  successHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  
  successIconContainer: {
    marginBottom: SPACING.base,
  },
  
  successTitle: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  
  successSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.base,
  },
  
  qrSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  
  qrContainer: {
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
    ...SHADOWS.base,
    position: 'relative',
  },
  
  qrContainerUsed: {
    opacity: 0.6,
  },
  
  usedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  
  usedText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.success,
    marginTop: SPACING.sm,
  },
  
  alphanumericContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.base,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  
  alphanumericCode: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    letterSpacing: 2,
    marginRight: SPACING.md,
  },
  
  codeInstructions: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
  
  offerDetailsCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.base,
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
    marginBottom: SPACING.base,
  },
  
  offerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  
  offerInfoText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  
  pointsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
  },
  
  pointsContent: {
    marginLeft: SPACING.md,
  },
  
  pointsLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  pointsAmount: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.warning,
  },
  
  actionSection: {
    padding: SPACING.base,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  
  directionsButton: {
    marginBottom: SPACING.base,
  },
  
  markUsedButton: {
    backgroundColor: COLORS.success,
  },
  
  findMoreButton: {
    backgroundColor: COLORS.accent,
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

export default RedemptionCodeScreen;
