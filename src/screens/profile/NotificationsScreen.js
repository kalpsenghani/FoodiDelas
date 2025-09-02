import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  FlatList,
  Alert
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberHeader from '../../components/common/UberHeader';
import UberButton from '../../components/common/UberButton';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const NotificationsScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'offers', 'orders', 'updates'

  // Mock notifications data
  const notifications = [
    {
      id: '1',
      type: 'offer',
      title: 'New Offer Available!',
      message: '20% off at Bella Vista Italian - Limited time offer',
      timestamp: '2 min ago',
      isRead: false,
      icon: 'gift',
      iconColor: COLORS.accent,
      actionable: true,
      data: { offerId: '1', restaurantId: '1' }
    },
    {
      id: '2',
      type: 'order',
      title: 'Order Confirmed',
      message: 'Your order from Pizza Palace is being prepared',
      timestamp: '15 min ago',
      isRead: false,
      icon: 'checkmark-circle',
      iconColor: COLORS.success,
      actionable: true,
      data: { orderId: '123' }
    },
    {
      id: '3',
      type: 'offer',
      title: 'Offer Expiring Soon',
      message: 'Your saved offer at Sushi Express expires in 2 hours',
      timestamp: '1 hour ago',
      isRead: true,
      icon: 'time',
      iconColor: COLORS.warning,
      actionable: true,
      data: { offerId: '2' }
    },
    {
      id: '4',
      type: 'update',
      title: 'Points Earned!',
      message: 'You earned 100 points from your recent order',
      timestamp: '3 hours ago',
      isRead: true,
      icon: 'star',
      iconColor: COLORS.warning,
      actionable: false,
      data: { points: 100 }
    },
    {
      id: '5',
      type: 'order',
      title: 'Order Delivered',
      message: 'Your order from Burger Junction has been delivered',
      timestamp: '1 day ago',
      isRead: true,
      icon: 'checkmark-done-circle',
      iconColor: COLORS.success,
      actionable: true,
      data: { orderId: '122' }
    },
    {
      id: '6',
      type: 'update',
      title: 'New Restaurant Added',
      message: 'Taco Fiesta is now available in your area',
      timestamp: '2 days ago',
      isRead: true,
      icon: 'restaurant',
      iconColor: COLORS.secondary,
      actionable: true,
      data: { restaurantId: '5' }
    },
    {
      id: '7',
      type: 'offer',
      title: 'Exclusive Weekend Deal',
      message: 'Special weekend offers available at 5 restaurants near you',
      timestamp: '3 days ago',
      isRead: true,
      icon: 'calendar',
      iconColor: COLORS.accent,
      actionable: true,
      data: { campaignId: 'weekend' }
    },
    {
      id: '8',
      type: 'update',
      title: 'Achievement Unlocked!',
      message: 'Congratulations! You\'ve reached Explorer status',
      timestamp: '1 week ago',
      isRead: true,
      icon: 'trophy',
      iconColor: COLORS.warning,
      actionable: false,
      data: { achievement: 'explorer' }
    },
  ];

  const getFilteredNotifications = () => {
    if (activeTab === 'all') return notifications;
    return notifications.filter(notif => notif.type === activeTab || 
      (activeTab === 'updates' && notif.type === 'update'));
  };

  const getTabCount = (type) => {
    if (type === 'all') return notifications.length;
    return notifications.filter(notif => notif.type === type || 
      (type === 'updates' && notif.type === 'update')).length;
  };

  const handleNotificationPress = (notification) => {
    if (!notification.actionable) return;

    switch (notification.type) {
      case 'offer':
        if (notification.data.offerId) {
          navigation.navigate('OfferDetail', { offerId: notification.data.offerId });
        } else if (notification.data.campaignId) {
          navigation.navigate('Home');
        }
        break;
      case 'order':
        navigation.navigate('Orders');
        break;
      case 'update':
        if (notification.data.restaurantId) {
          navigation.navigate('RestaurantDetail', { restaurantId: notification.data.restaurantId });
        }
        break;
    }
  };

  const handleMarkAllAsRead = () => {
    Alert.alert("Mark All as Read", "All notifications have been marked as read.");
  };

  const handleClearAll = () => {
    Alert.alert(
      "Clear All Notifications",
      "Are you sure you want to clear all notifications? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Clear All", 
          style: "destructive",
          onPress: () => Alert.alert("Cleared", "All notifications have been cleared.")
        }
      ]
    );
  };

  const renderTabBar = () => (
    <View style={styles.tabBar}>
      {[
        { key: 'all', label: 'All', icon: 'notifications' },
        { key: 'offers', label: 'Offers', icon: 'gift' },
        { key: 'orders', label: 'Orders', icon: 'receipt' },
        { key: 'updates', label: 'Updates', icon: 'information-circle' },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[styles.tab, activeTab === tab.key && styles.activeTab]}
          onPress={() => setActiveTab(tab.key)}
        >
          <Icon 
            name={tab.icon} 
            size={16} 
            color={activeTab === tab.key ? COLORS.primary : COLORS.textSecondary} 
          />
          <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
            {tab.label} ({getTabCount(tab.key)})
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderNotificationItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.notificationItem, !item.isRead && styles.unreadNotification]}
      onPress={() => handleNotificationPress(item)}
      activeOpacity={item.actionable ? 0.7 : 1}
    >
      <View style={[styles.notificationIcon, { backgroundColor: item.iconColor + '20' }]}>
        <Icon name={item.icon} size={24} color={item.iconColor} />
      </View>
      
      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <Text style={[styles.notificationTitle, !item.isRead && styles.unreadTitle]}>
            {item.title}
          </Text>
          <Text style={styles.notificationTimestamp}>{item.timestamp}</Text>
        </View>
        
        <Text style={styles.notificationMessage}>{item.message}</Text>
        
        {item.actionable && (
          <View style={styles.notificationFooter}>
            <Text style={styles.viewAction}>Tap to view</Text>
            <Icon name="chevron-forward" size={16} color={COLORS.accent} />
          </View>
        )}
      </View>
      
      {!item.isRead && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="notifications-off-outline" size={64} color={COLORS.textTertiary} />
      <Text style={styles.emptyTitle}>No Notifications</Text>
      <Text style={styles.emptySubtitle}>
        {activeTab === 'all' 
          ? "You're all caught up! Check back later for new notifications."
          : `No ${activeTab} notifications at the moment.`
        }
      </Text>
    </View>
  );

  const filteredNotifications = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <UberHeader
        title={`Notifications${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
        onLeftPress={() => navigation.goBack()}
        rightIcon={<Icon name="ellipsis-horizontal" size={24} color={COLORS.textPrimary} />}
        onRightPress={() => {
          Alert.alert(
            "Options",
            "Choose an action",
            [
              { text: "Mark All as Read", onPress: handleMarkAllAsRead },
              { text: "Clear All", onPress: handleClearAll, style: "destructive" },
              { text: "Cancel", style: "cancel" }
            ]
          );
        }}
      />

      {renderTabBar()}
      
      <View style={styles.content}>
        {filteredNotifications.length > 0 ? (
          <FlatList
            data={filteredNotifications}
            renderItem={renderNotificationItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.notificationsList}
          />
        ) : (
          renderEmptyState()
        )}
      </View>

      {/* Quick Actions */}
      {unreadCount > 0 && (
        <View style={styles.quickActions}>
          <UberButton
            title="Mark All as Read"
            variant="secondary"
            onPress={handleMarkAllAsRead}
            style={styles.quickActionButton}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.xs,
  },
  
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  
  tabText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  activeTabText: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  
  content: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  
  notificationsList: {
    padding: SPACING.base,
  },
  
  notificationItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.base,
    position: 'relative',
  },
  
  unreadNotification: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },
  
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.base,
  },
  
  notificationContent: {
    flex: 1,
  },
  
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xs,
  },
  
  notificationTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: SPACING.sm,
  },
  
  unreadTitle: {
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  
  notificationTimestamp: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textTertiary,
  },
  
  notificationMessage: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeight.snug * TYPOGRAPHY.fontSize.sm,
    marginBottom: SPACING.sm,
  },
  
  notificationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  viewAction: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.accent,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    marginRight: SPACING.xs,
  },
  
  unreadDot: {
    position: 'absolute',
    top: SPACING.base,
    right: SPACING.base,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent,
  },
  
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textSecondary,
    marginTop: SPACING.base,
    marginBottom: SPACING.sm,
  },
  
  emptySubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textTertiary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
  },
  
  quickActions: {
    padding: SPACING.base,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  
  quickActionButton: {
    // Quick action button styles
  },
});

export default NotificationsScreen;