import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Switch,
  Modal,
  Linking
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberHeader from '../../components/common/UberHeader';
import UberButton from '../../components/common/UberButton';
import UberInput from '../../components/common/UberInput';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const SettingsScreen = ({ navigation }) => {
  // Settings states
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [locationServices, setLocationServices] = useState(true);
  const [dataSync, setDataSync] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  
  // Modal states
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
  
  // Current settings
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [selectedCurrency, setSelectedCurrency] = useState('CAD');
  const [feedbackText, setFeedbackText] = useState('');

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' },
    { code: 'de', name: 'Deutsch' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' },
  ];

  const currencies = [
    { code: 'CAD', name: 'Canadian Dollar', symbol: '$' },
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  ];

  const handleClearCache = () => {
    Alert.alert(
      "Clear Cache",
      "This will clear all cached data and may slow down the app temporarily. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Clear", 
          style: "destructive",
          onPress: () => {
            // Simulate cache clearing
            Alert.alert("Success", "Cache cleared successfully!");
          }
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action cannot be undone. All your data will be permanently deleted.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: () => {
            Alert.alert("Confirm", "Are you absolutely sure? Type 'DELETE' to confirm.", [
              { text: "Cancel", style: "cancel" },
              { text: "Confirm Delete", style: "destructive" }
            ]);
          }
        }
      ]
    );
  };

  const handleSendFeedback = () => {
    if (feedbackText.trim()) {
      Alert.alert("Thank You!", "Your feedback has been sent to our team.");
      setFeedbackText('');
      setFeedbackModalVisible(false);
    } else {
      Alert.alert("Error", "Please enter some feedback before sending.");
    }
  };

  const renderSettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    rightComponent, 
    onPress, 
    showBorder = true,
    danger = false 
  }) => (
    <TouchableOpacity
      style={[styles.settingItem, !showBorder && styles.settingItemNoBorder]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
          <Icon 
            name={icon} 
            size={20} 
            color={danger ? COLORS.error : COLORS.textSecondary} 
          />
        </View>
        <View style={styles.settingContent}>
          <Text style={[styles.settingTitle, danger && styles.settingTitleDanger]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={styles.settingSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      {rightComponent}
    </TouchableOpacity>
  );

  const renderSection = (title, children) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );

  const renderLanguageModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={languageModalVisible}
      onRequestClose={() => setLanguageModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Language</Text>
            <TouchableOpacity onPress={() => setLanguageModalVisible(false)}>
              <Icon name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalList}>
            {languages.map((language) => (
              <TouchableOpacity
                key={language.code}
                style={styles.modalItem}
                onPress={() => {
                  setSelectedLanguage(language.name);
                  setLanguageModalVisible(false);
                  Alert.alert("Language Changed", `Language set to ${language.name}`);
                }}
              >
                <Text style={styles.modalItemText}>{language.name}</Text>
                {selectedLanguage === language.name && (
                  <Icon name="checkmark" size={20} color={COLORS.accent} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderCurrencyModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={currencyModalVisible}
      onRequestClose={() => setCurrencyModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Currency</Text>
            <TouchableOpacity onPress={() => setCurrencyModalVisible(false)}>
              <Icon name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalList}>
            {currencies.map((currency) => (
              <TouchableOpacity
                key={currency.code}
                style={styles.modalItem}
                onPress={() => {
                  setSelectedCurrency(currency.code);
                  setCurrencyModalVisible(false);
                  Alert.alert("Currency Changed", `Currency set to ${currency.name}`);
                }}
              >
                <View style={styles.currencyInfo}>
                  <Text style={styles.modalItemText}>{currency.name}</Text>
                  <Text style={styles.currencySymbol}>{currency.symbol}</Text>
                </View>
                {selectedCurrency === currency.code && (
                  <Icon name="checkmark" size={20} color={COLORS.accent} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderFeedbackModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={feedbackModalVisible}
      onRequestClose={() => setFeedbackModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Send Feedback</Text>
            <TouchableOpacity onPress={() => setFeedbackModalVisible(false)}>
              <Icon name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <UberInput
            label="Your Feedback"
            value={feedbackText}
            onChangeText={setFeedbackText}
            placeholder="Tell us what you think..."
            multiline
            numberOfLines={6}
            style={styles.feedbackInput}
          />
          
          <View style={styles.modalButtons}>
            <UberButton
              title="Cancel"
              variant="secondary"
              onPress={() => setFeedbackModalVisible(false)}
              style={styles.modalButton}
            />
            <UberButton
              title="Send Feedback"
              onPress={handleSendFeedback}
              style={styles.modalButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <UberHeader
        title="Settings"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Notifications Section */}
        {renderSection("Notifications", [
          renderSettingItem({
            icon: "notifications",
            title: "Push Notifications",
            subtitle: "Receive notifications about offers and updates",
            rightComponent: (
              <Switch
                value={pushNotifications}
                onValueChange={setPushNotifications}
                trackColor={{ false: COLORS.border, true: COLORS.accent }}
                thumbColor={COLORS.background}
              />
            )
          }),
          renderSettingItem({
            icon: "mail",
            title: "Email Notifications",
            subtitle: "Receive email updates and newsletters",
            rightComponent: (
              <Switch
                value={emailNotifications}
                onValueChange={setEmailNotifications}
                trackColor={{ false: COLORS.border, true: COLORS.accent }}
                thumbColor={COLORS.background}
              />
            )
          }),
          renderSettingItem({
            icon: "chatbubble",
            title: "SMS Notifications",
            subtitle: "Receive text messages for urgent updates",
            rightComponent: (
              <Switch
                value={smsNotifications}
                onValueChange={setSmsNotifications}
                trackColor={{ false: COLORS.border, true: COLORS.accent }}
                thumbColor={COLORS.background}
              />
            ),
            showBorder: false
          })
        ])}

        {/* App Preferences Section */}
        {renderSection("App Preferences", [
          renderSettingItem({
            icon: "language",
            title: "Language",
            subtitle: selectedLanguage,
            rightComponent: <Icon name="chevron-forward" size={20} color={COLORS.textTertiary} />,
            onPress: () => setLanguageModalVisible(true)
          }),
          renderSettingItem({
            icon: "card",
            title: "Currency",
            subtitle: selectedCurrency,
            rightComponent: <Icon name="chevron-forward" size={20} color={COLORS.textTertiary} />,
            onPress: () => setCurrencyModalVisible(true)
          }),
          renderSettingItem({
            icon: "moon",
            title: "Dark Mode",
            subtitle: "Enable dark theme (Coming Soon)",
            rightComponent: (
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: COLORS.border, true: COLORS.accent }}
                thumbColor={COLORS.background}
                disabled={true}
              />
            )
          }),
          renderSettingItem({
            icon: "phone-portrait",
            title: "Haptic Feedback",
            subtitle: "Enable vibration for interactions",
            rightComponent: (
              <Switch
                value={hapticFeedback}
                onValueChange={setHapticFeedback}
                trackColor={{ false: COLORS.border, true: COLORS.accent }}
                thumbColor={COLORS.background}
              />
            ),
            showBorder: false
          })
        ])}

        {/* Privacy & Security Section */}
        {renderSection("Privacy & Security", [
          renderSettingItem({
            icon: "location",
            title: "Location Services",
            subtitle: "Allow app to access your location",
            rightComponent: (
              <Switch
                value={locationServices}
                onValueChange={setLocationServices}
                trackColor={{ false: COLORS.border, true: COLORS.accent }}
                thumbColor={COLORS.background}
              />
            )
          }),
          renderSettingItem({
            icon: "sync",
            title: "Data Sync",
            subtitle: "Sync data across devices",
            rightComponent: (
              <Switch
                value={dataSync}
                onValueChange={setDataSync}
                trackColor={{ false: COLORS.border, true: COLORS.accent }}
                thumbColor={COLORS.background}
              />
            )
          }),
          renderSettingItem({
            icon: "shield-checkmark",
            title: "Privacy Policy",
            subtitle: "View our privacy policy",
            rightComponent: <Icon name="open" size={20} color={COLORS.textTertiary} />,
            onPress: () => Linking.openURL('https://foodideals.com/privacy')
          }),
          renderSettingItem({
            icon: "document-text",
            title: "Terms of Service",
            subtitle: "View terms and conditions",
            rightComponent: <Icon name="open" size={20} color={COLORS.textTertiary} />,
            onPress: () => Linking.openURL('https://foodideals.com/terms'),
            showBorder: false
          })
        ])}

        {/* Support Section */}
        {renderSection("Support", [
          renderSettingItem({
            icon: "chatbubble-ellipses",
            title: "Send Feedback",
            subtitle: "Help us improve the app",
            rightComponent: <Icon name="chevron-forward" size={20} color={COLORS.textTertiary} />,
            onPress: () => setFeedbackModalVisible(true)
          }),
          renderSettingItem({
            icon: "help-circle",
            title: "Help Center",
            subtitle: "Get help and view FAQs",
            rightComponent: <Icon name="open" size={20} color={COLORS.textTertiary} />,
            onPress: () => Linking.openURL('https://foodideals.com/help')
          }),
          renderSettingItem({
            icon: "mail",
            title: "Contact Support",
            subtitle: "Get in touch with our team",
            rightComponent: <Icon name="chevron-forward" size={20} color={COLORS.textTertiary} />,
            onPress: () => Linking.openURL('mailto:support@foodideals.com')
          }),
          renderSettingItem({
            icon: "star",
            title: "Rate App",
            subtitle: "Rate us on the App Store",
            rightComponent: <Icon name="open" size={20} color={COLORS.textTertiary} />,
            onPress: () => Alert.alert("Rate App", "Thank you for your support!"),
            showBorder: false
          })
        ])}

        {/* Data & Storage Section */}
        {renderSection("Data & Storage", [
          renderSettingItem({
            icon: "trash",
            title: "Clear Cache",
            subtitle: "Free up storage space",
            rightComponent: <Icon name="chevron-forward" size={20} color={COLORS.textTertiary} />,
            onPress: handleClearCache
          }),
          renderSettingItem({
            icon: "download",
            title: "Download Data",
            subtitle: "Export your account data",
            rightComponent: <Icon name="chevron-forward" size={20} color={COLORS.textTertiary} />,
            onPress: () => Alert.alert("Coming Soon", "Data export will be available soon"),
            showBorder: false
          })
        ])}

        {/* Danger Zone Section */}
        {renderSection("Danger Zone", [
          renderSettingItem({
            icon: "trash",
            title: "Delete Account",
            subtitle: "Permanently delete your account and data",
            rightComponent: <Icon name="chevron-forward" size={20} color={COLORS.error} />,
            onPress: handleDeleteAccount,
            showBorder: false,
            danger: true
          })
        ])}

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>FoodiDeals v1.0.0</Text>
          <Text style={styles.buildNumber}>Build 2024.1.1</Text>
        </View>
      </ScrollView>

      {renderLanguageModal()}
      {renderCurrencyModal()}
      {renderFeedbackModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  scrollView: {
    flex: 1,
  },
  
  section: {
    marginBottom: SPACING.lg,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textSecondary,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.backgroundSecondary,
  },
  
  sectionContent: {
    backgroundColor: COLORS.background,
  },
  
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  settingItemNoBorder: {
    borderBottomWidth: 0,
  },
  
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  
  settingIconDanger: {
    backgroundColor: COLORS.error + '20',
  },
  
  settingContent: {
    flex: 1,
  },
  
  settingTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  settingTitleDanger: {
    color: COLORS.error,
  },
  
  settingSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  appInfo: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.base,
  },
  
  appVersion: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  
  buildNumber: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textTertiary,
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  modalContent: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    width: '90%',
    maxHeight: '80%',
  },
  
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  
  modalTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
  },
  
  modalList: {
    maxHeight: 300,
  },
  
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  modalItemText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textPrimary,
  },
  
  currencyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  currencySymbol: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    marginLeft: SPACING.md,
  },
  
  feedbackInput: {
    height: 120,
    textAlignVertical: 'top',
    marginBottom: SPACING.lg,
  },
  
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  modalButton: {
    flex: 1,
    marginHorizontal: SPACING.sm,
  },
});

export default SettingsScreen;
