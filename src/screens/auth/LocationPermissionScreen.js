import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal
} from 'react-native';
import * as Location from 'expo-location';
import Icon from 'react-native-vector-icons/Ionicons';
import UberButton from '../../components/common/UberButton';
import UberInput from '../../components/common/UberInput';
import AnimatedView from '../../components/common/AnimatedView';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS } from '../../constants/theme';

const LocationPermissionScreen = ({ navigation, route }) => {
  const [loading, setLoading] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualLocation, setManualLocation] = useState('');
  const { isFromRegistration = false } = route?.params || {};

  const handleEnableLocation = async () => {
    setLoading(true);
    try {
      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status === 'granted') {
        // Get current location
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        
        // Reverse geocode to get address
        const address = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        
        const currentAddress = address[0];
        const locationString = `${currentAddress.city}, ${currentAddress.region}`;
        
        Alert.alert(
          "Location Enabled",
          `Great! We found you in ${locationString}. You'll now see deals near you.`,
          [
            {
              text: "Continue",
              onPress: () => navigateNext(location.coords, locationString)
            }
          ]
        );
      } else {
        Alert.alert(
          "Permission Denied",
          "Location permission is needed to show nearby deals. You can set your location manually instead.",
          [
            { text: "Try Again", onPress: handleEnableLocation },
            { text: "Set Manually", onPress: () => setShowManualEntry(true) }
          ]
        );
      }
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert(
        "Location Error",
        "Unable to get your location. Please try again or set it manually.",
        [
          { text: "Retry", onPress: handleEnableLocation },
          { text: "Set Manually", onPress: () => setShowManualEntry(true) }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleManualLocation = async () => {
    if (!manualLocation.trim()) {
      Alert.alert("Error", "Please enter your city or address");
      return;
    }

    setLoading(true);
    try {
      // Geocode the manual location
      const locations = await Location.geocodeAsync(manualLocation);
      
      if (locations.length > 0) {
        const coords = locations[0];
        Alert.alert(
          "Location Set",
          `Location set to ${manualLocation}. You'll see deals in this area.`,
          [
            {
              text: "Continue",
              onPress: () => navigateNext(coords, manualLocation)
            }
          ]
        );
      } else {
        Alert.alert("Error", "Unable to find that location. Please try a different address or city name.");
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      Alert.alert("Error", "Unable to set location. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
      setShowManualEntry(false);
    }
  };

  const navigateNext = (coords, locationString) => {
    // Store location data (you might want to use AsyncStorage or context)
    // For now, just navigate to the main app
    if (isFromRegistration) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } else {
      navigation.navigate('MainTabs');
    }
  };

  const handleSkip = () => {
    Alert.alert(
      "Skip Location",
      "You can enable location services later in settings to get personalized deals.",
      [
        { text: "Go Back", style: "cancel" },
        { 
          text: "Skip", 
          onPress: () => navigateNext(null, "Location not set")
        }
      ]
    );
  };

  const renderManualLocationModal = () => (
    <Modal
      visible={showManualEntry}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity 
            onPress={() => setShowManualEntry(false)}
            style={styles.modalCloseButton}
          >
            <Icon name="close" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Set Location Manually</Text>
          <View style={styles.modalHeaderSpacer} />
        </View>
        
        <View style={styles.modalContent}>
          <Text style={styles.modalSubtitle}>
            Enter your city, neighborhood, or address to find deals near you
          </Text>
          
          <UberInput
            label="Your Location"
            placeholder="e.g., Downtown Toronto, ON"
            value={manualLocation}
            onChangeText={setManualLocation}
            leftIcon={<Icon name="location" size={20} color={COLORS.textSecondary} />}
            style={styles.locationInput}
          />
          
          <UberButton
            title="Set Location"
            onPress={handleManualLocation}
            loading={loading}
            style={styles.setLocationButton}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <View style={styles.content}>
        <AnimatedView animationType="fadeInUp" delay={200}>
          {/* Illustration */}
          <View style={styles.illustrationContainer}>
            <View style={styles.mainIcon}>
              <Icon name="location" size={80} color={COLORS.secondary} />
            </View>
            
            {/* Animated location pins */}
            <AnimatedView 
              animationType="fadeInScale" 
              delay={600}
              style={[styles.floatingPin, styles.pin1]}
            >
              <Icon name="restaurant" size={16} color={COLORS.accent} />
            </AnimatedView>
            
            <AnimatedView 
              animationType="fadeInScale" 
              delay={800}
              style={[styles.floatingPin, styles.pin2]}
            >
              <Icon name="cafe" size={16} color={COLORS.warning} />
            </AnimatedView>
            
            <AnimatedView 
              animationType="fadeInScale" 
              delay={1000}
              style={[styles.floatingPin, styles.pin3]}
            >
              <Icon name="pizza" size={16} color={COLORS.error} />
            </AnimatedView>
          </View>
        </AnimatedView>

        <AnimatedView animationType="fadeInUp" delay={400}>
          {/* Content */}
          <View style={styles.textContent}>
            <Text style={styles.title}>Find Deals Near You</Text>
            <Text style={styles.subtitle}>
              We need your location to show nearby restaurant offers and help you discover amazing deals in your area.
            </Text>
            
            <View style={styles.privacyNote}>
              <Icon name="shield-checkmark" size={20} color={COLORS.success} />
              <Text style={styles.privacyText}>
                We only use location to find nearby deals. Your privacy is protected.
              </Text>
            </View>
          </View>
        </AnimatedView>
      </View>

      {/* Action Buttons */}
      <AnimatedView animationType="fadeInUp" delay={600}>
        <View style={styles.actions}>
          <UberButton
            title="Enable Location"
            onPress={handleEnableLocation}
            loading={loading}
            style={styles.enableButton}
            icon={<Icon name="location" size={20} color={COLORS.textInverse} />}
          />
          
          <UberButton
            title="Set Location Manually"
            variant="secondary"
            onPress={() => setShowManualEntry(true)}
            style={styles.manualButton}
            icon={<Icon name="create" size={20} color={COLORS.textPrimary} />}
          />
          
          <TouchableOpacity 
            style={styles.skipButton}
            onPress={handleSkip}
          >
            <Text style={styles.skipButtonText}>Skip for Now</Text>
          </TouchableOpacity>
        </View>
      </AnimatedView>

      {renderManualLocationModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: SPACING['4xl'],
    position: 'relative',
    height: 200,
  },
  
  mainIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  
  floatingPin: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  
  pin1: {
    top: 30,
    right: 20,
  },
  
  pin2: {
    bottom: 40,
    left: 30,
  },
  
  pin3: {
    top: 80,
    left: 0,
  },
  
  textContent: {
    alignItems: 'center',
  },
  
  title: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.base,
  },
  
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
    marginBottom: SPACING.xl,
  },
  
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    padding: SPACING.base,
    borderRadius: RADIUS.base,
    marginBottom: SPACING.xl,
  },
  
  privacyText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
    lineHeight: TYPOGRAPHY.lineHeight.normal * TYPOGRAPHY.fontSize.sm,
  },
  
  actions: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
  },
  
  enableButton: {
    marginBottom: SPACING.base,
  },
  
  manualButton: {
    marginBottom: SPACING.lg,
  },
  
  skipButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  
  skipButtonText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  modalCloseButton: {
    padding: SPACING.sm,
  },
  
  modalTitle: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  
  modalHeaderSpacer: {
    width: 40, // Balance the close button
  },
  
  modalContent: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
  
  modalSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
    marginBottom: SPACING.xl,
  },
  
  locationInput: {
    marginBottom: SPACING.xl,
  },
  
  setLocationButton: {
    // Button styles
  },
});

export default LocationPermissionScreen;
