import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../contexts/AuthContext';
import UberButton from '../../components/common/UberButton';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      "Sign out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Sign out", 
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              await logout();
            } catch (error) {
              Alert.alert("Error", "Failed to sign out. Please try again.");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const menuItems = [
    {
      id: 'orders',
      title: 'Your orders',
      subtitle: 'View past and current orders',
      icon: 'receipt-outline',
      onPress: () => navigation.navigate('Orders'),
    },
    {
      id: 'rewards',
      title: 'Points & Rewards',
      subtitle: 'Earn points and redeem rewards',
      icon: 'gift-outline',
      onPress: () => navigation.navigate('PointsRewards'),
    },
    {
      id: 'notifications',
      title: 'Notifications',
      subtitle: 'Manage your notification preferences',
      icon: 'notifications-outline',
      onPress: () => navigation.navigate('Notifications'),
    },
    {
      id: 'payment',
      title: 'Payment methods',
      subtitle: 'Manage cards and payment options',
      icon: 'card-outline',
      onPress: () => Alert.alert("Coming Soon", "Payment methods will be available soon."),
    },
    {
      id: 'favorites',
      title: 'Favorites',
      subtitle: 'Your favorite restaurants and deals',
      icon: 'heart-outline',
      onPress: () => Alert.alert("Coming Soon", "Favorites will be available soon."),
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'App preferences and account settings',
      icon: 'settings-outline',
      onPress: () => Alert.alert("Coming Soon", "Settings will be available soon."),
    },
    {
      id: 'help',
      title: 'Help & Support',
      subtitle: 'Get help and contact support',
      icon: 'help-circle-outline',
      onPress: () => Alert.alert("Coming Soon", "Help & Support will be available soon."),
    },
  ];

  const renderMenuItem = (item) => (
    <TouchableOpacity
      key={item.id}
      style={styles.menuItem}
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuIcon}>
        <Icon name={item.icon} size={24} color={COLORS.textSecondary} />
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
      </View>
      <Icon name="chevron-forward" size={20} color={COLORS.textTertiary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
              <Image
                source={{ 
                  uri: user?.photoURL || 'https://via.placeholder.com/100x100?text=User' 
                }}
                style={styles.avatar}
              />
              <TouchableOpacity style={styles.editAvatarButton}>
                <Icon name="camera" size={16} color={COLORS.textInverse} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.userInfo}>
              <Text style={styles.userName}>
                {user?.displayName || 'User'}
              </Text>
              <Text style={styles.userEmail}>
                {user?.email}
              </Text>
              {!user?.emailVerified && (
                <TouchableOpacity style={styles.verifyButton}>
                  <Icon name="warning" size={16} color={COLORS.warning} />
                  <Text style={styles.verifyText}>Verify email</Text>
                </TouchableOpacity>
              )}
            </View>
            
            <TouchableOpacity style={styles.editButton}>
              <Icon name="create-outline" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>1,250</Text>
            <Text style={styles.statLabel}>Points</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>$45</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map(renderMenuItem)}
        </View>

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <UberButton
            title="Sign out"
            variant="outline"
            onPress={handleLogout}
            loading={loading}
            style={styles.logoutButton}
          />
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>FoodiDeals v1.0.0</Text>
          <View style={styles.appInfoLinks}>
            <TouchableOpacity>
              <Text style={styles.appInfoLink}>Privacy Policy</Text>
            </TouchableOpacity>
            <Text style={styles.appInfoSeparator}>•</Text>
            <TouchableOpacity>
              <Text style={styles.appInfoLink}>Terms of Service</Text>
            </TouchableOpacity>
          </View>
    </View>
      </ScrollView>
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
  
  header: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  avatarContainer: {
    position: 'relative',
    marginRight: SPACING.base,
  },
  
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.backgroundSecondary,
  },
  
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  
  userInfo: {
    flex: 1,
  },
  
  userName: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  userEmail: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  
  verifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  verifyText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.warning,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    marginLeft: SPACING.xs,
  },
  
  editButton: {
    padding: SPACING.sm,
  },
  
  statsCard: {
    backgroundColor: COLORS.background,
    marginHorizontal: SPACING.base,
    marginVertical: SPACING.lg,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    ...SHADOWS.base,
  },
  
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  
  statNumber: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  statLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  
  menuSection: {
    backgroundColor: COLORS.background,
    marginHorizontal: SPACING.base,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    ...SHADOWS.base,
  },
  
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  menuIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.base,
  },
  
  menuContent: {
    flex: 1,
  },
  
  menuTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  
  menuSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },
  
  logoutSection: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING['2xl'],
  },
  
  logoutButton: {
    borderColor: COLORS.error,
  },
  
  appInfo: {
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING['2xl'],
  },
  
  appInfoText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textTertiary,
    marginBottom: SPACING.md,
  },
  
  appInfoLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  appInfoLink: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  appInfoSeparator: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textTertiary,
    marginHorizontal: SPACING.md,
  },
});

export default ProfileScreen;

