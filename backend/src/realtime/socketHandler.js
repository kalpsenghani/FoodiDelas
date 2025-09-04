const jwt = require('jsonwebtoken');
const { prisma } = require('../config/database');
const { cache } = require('../config/redis');
const logger = require('../utils/logger');

// Socket.IO handler setup
const setupSocketIO = (io) => {
  try {
    logger.info('Setting up Socket.IO handlers...');
    
    // Middleware for authentication
    io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization;
        
        if (!token) {
          return next(new Error('Authentication token required'));
        }
        
        // Remove 'Bearer ' prefix if present
        const cleanToken = token.replace('Bearer ', '');
        
        // Verify JWT token
        const decoded = jwt.verify(cleanToken, process.env.JWT_SECRET);
        
        // Get user information
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            currentTier: true,
            defaultLocation: true,
            locationRadius: true
          }
        });
        
        if (!user) {
          return next(new Error('User not found'));
        }
        
        // Attach user to socket
        socket.user = user;
        next();
        
      } catch (error) {
        logger.error('Socket authentication error:', error);
        next(new Error('Authentication failed'));
      }
    });
    
    // Connection handler
    io.on('connection', (socket) => {
      handleConnection(socket, io);
    });
    
    // Disconnection handler
    io.on('disconnect', (socket) => {
      handleDisconnection(socket);
    });
    
    logger.info('✅ Socket.IO handlers setup completed');
    
  } catch (error) {
    logger.error('❌ Failed to setup Socket.IO handlers:', error);
    throw error;
  }
};

// Handle new connection
const handleConnection = async (socket, io) => {
  try {
    const userId = socket.user.id;
    const userEmail = socket.user.email;
    
    logger.info(`User connected: ${userEmail} (${userId})`);
    
    // Store socket connection in Redis
    await cache.set(`socket:${userId}`, socket.id, 24 * 60 * 60); // 24 hours TTL
    
    // Join user to personal room
    socket.join(`user:${userId}`);
    
    // Join user to location-based room if location exists
    if (socket.user.defaultLocation) {
      const locationRoom = getLocationRoom(socket.user.defaultLocation);
      socket.join(locationRoom);
      logger.info(`User ${userEmail} joined location room: ${locationRoom}`);
    }
    
    // Join user to tier-based room
    const tierRoom = `tier:${socket.user.currentTier}`;
    socket.join(tierRoom);
    
    // Send welcome message
    socket.emit('welcome', {
      message: `Welcome back, ${socket.user.firstName}!`,
      userId: userId,
      tier: socket.user.currentTier,
      timestamp: new Date().toISOString()
    });
    
    // Send user's current data
    await sendUserData(socket);
    
    // Handle location updates
    socket.on('location_update', async (data) => {
      await handleLocationUpdate(socket, data, io);
    });
    
    // Handle offer interactions
    socket.on('offer_view', async (data) => {
      await handleOfferView(socket, data);
    });
    
    socket.on('offer_save', async (data) => {
      await handleOfferSave(socket, data);
    });
    
    socket.on('offer_share', async (data) => {
      await handleOfferShare(socket, data);
    });
    
    // Handle check-in requests
    socket.on('checkin_request', async (data) => {
      await handleCheckinRequest(socket, data, io);
    });
    
    // Handle real-time chat (if implemented)
    socket.on('chat_message', async (data) => {
      await handleChatMessage(socket, data, io);
    });
    
    // Handle user preferences updates
    socket.on('preferences_update', async (data) => {
      await handlePreferencesUpdate(socket, data);
    });
    
    // Handle notification acknowledgments
    socket.on('notification_read', async (data) => {
      await handleNotificationRead(socket, data);
    });
    
    // Handle user activity
    socket.on('user_activity', async (data) => {
      await handleUserActivity(socket, data);
    });
    
    // Handle restaurant search
    socket.on('restaurant_search', async (data) => {
      await handleRestaurantSearch(socket, data, io);
    });
    
    // Handle offer discovery
    socket.on('offer_discovery', async (data) => {
      await handleOfferDiscovery(socket, data, io);
    });
    
    // Handle friend location sharing
    socket.on('friend_location', async (data) => {
      await handleFriendLocation(socket, data, io);
    });
    
    // Handle emergency notifications
    socket.on('emergency_alert', async (data) => {
      await handleEmergencyAlert(socket, data, io);
    });
    
    // Handle payment status updates
    socket.on('payment_status', async (data) => {
      await handlePaymentStatus(socket, data);
    });
    
    // Handle subscription updates
    socket.on('subscription_update', async (data) => {
      await handleSubscriptionUpdate(socket, data);
    });
    
    // Handle achievement unlocks
    socket.on('achievement_unlock', async (data) => {
      await handleAchievementUnlock(socket, data, io);
    });
    
    // Handle points balance updates
    socket.on('points_update', async (data) => {
      await handlePointsUpdate(socket, data);
    });
    
    // Handle restaurant status changes
    socket.on('restaurant_status', async (data) => {
      await handleRestaurantStatus(socket, data, io);
    });
    
    // Handle offer quantity updates
    socket.on('offer_quantity', async (data) => {
      await handleOfferQuantity(socket, data, io);
    });
    
    // Handle user feedback
    socket.on('user_feedback', async (data) => {
      await handleUserFeedback(socket, data);
    });
    
    // Handle system health check
    socket.on('health_check', async () => {
      await handleHealthCheck(socket);
    });
    
    // Handle error
    socket.on('error', (error) => {
      logger.error(`Socket error for user ${userEmail}:`, error);
    });
    
    // Update user's last active time
    await prisma.user.update({
      where: { id: userId },
      data: { lastActiveDate: new Date() }
    });
    
  } catch (error) {
    logger.error(`Failed to handle connection for user ${socket.user?.email}:`, error);
    socket.emit('error', { message: 'Connection setup failed' });
  }
};

// Handle disconnection
const handleDisconnection = async (socket) => {
  try {
    if (socket.user) {
      const userId = socket.user.id;
      const userEmail = socket.user.email;
      
      logger.info(`User disconnected: ${userEmail} (${userId})`);
      
      // Remove socket connection from Redis
      await cache.del(`socket:${userId}`);
      
      // Update user's last active time
      await prisma.user.update({
        where: { id: userId },
        data: { lastActiveDate: new Date() }
      });
      
      // Leave all rooms
      socket.rooms.forEach(room => {
        if (room !== socket.id) {
          socket.leave(room);
        }
      });
    }
  } catch (error) {
    logger.error('Failed to handle disconnection:', error);
  }
};

// Handle location updates
const handleLocationUpdate = async (socket, data, io) => {
  try {
    const { latitude, longitude, accuracy, timestamp } = data;
    const userId = socket.user.id;
    
    // Validate location data
    if (!latitude || !longitude || !accuracy) {
      socket.emit('error', { message: 'Invalid location data' });
      return;
    }
    
    // Update user's location in database
    await prisma.user.update({
      where: { id: userId },
      data: {
        defaultLocation: {
          lat: latitude,
          lng: longitude,
          address: data.address || null,
          accuracy: accuracy,
          timestamp: timestamp || new Date().toISOString()
        }
      }
    });
    
    // Leave old location room
    if (socket.user.defaultLocation) {
      const oldLocationRoom = getLocationRoom(socket.user.defaultLocation);
      socket.leave(oldLocationRoom);
    }
    
    // Join new location room
    const newLocation = { lat: latitude, lng: longitude };
    const newLocationRoom = getLocationRoom(newLocation);
    socket.join(newLocationRoom);
    
    // Update socket user object
    socket.user.defaultLocation = newLocation;
    
    // Send nearby offers based on new location
    await sendNearbyOffers(socket, newLocation);
    
    // Notify other users in the area (optional)
    socket.to(newLocationRoom).emit('user_entered_area', {
      userId: userId,
      timestamp: new Date().toISOString()
    });
    
    logger.info(`User ${socket.user.email} location updated: ${latitude}, ${longitude}`);
    
  } catch (error) {
    logger.error('Failed to handle location update:', error);
    socket.emit('error', { message: 'Location update failed' });
  }
};

// Handle offer view
const handleOfferView = async (socket, data) => {
  try {
    const { offerId } = data;
    
    if (!offerId) {
      socket.emit('error', { message: 'Offer ID required' });
      return;
    }
    
    // Increment offer view count
    await prisma.offer.update({
      where: { id: offerId },
      data: {
        views: {
          increment: 1
        }
      }
    });
    
    // Log offer view for analytics
    await prisma.auditLog.create({
      data: {
        entityType: 'OFFER',
        entityId: offerId,
        action: 'VIEW',
        performedBy: socket.user.id,
        ipAddress: socket.handshake.address,
        metadata: {
          viewMethod: 'socket',
          timestamp: new Date().toISOString()
        }
      }
    });
    
    logger.info(`Offer ${offerId} viewed by user ${socket.user.email}`);
    
  } catch (error) {
    logger.error('Failed to handle offer view:', error);
  }
};

// Handle offer save
const handleOfferSave = async (socket, data) => {
  try {
    const { offerId } = data;
    
    if (!offerId) {
      socket.emit('error', { message: 'Offer ID required' });
      return;
    }
    
    // Increment offer save count
    await prisma.offer.update({
      where: { id: offerId },
      data: {
        saves: {
          increment: 1
        }
      }
    });
    
    // Log offer save for analytics
    await prisma.auditLog.create({
      data: {
        entityType: 'OFFER',
        entityId: offerId,
        action: 'SAVE',
        performedBy: socket.user.id,
        metadata: {
          saveMethod: 'socket',
          timestamp: new Date().toISOString()
        }
      }
    });
    
    socket.emit('offer_saved', {
      offerId: offerId,
      message: 'Offer saved successfully',
      timestamp: new Date().toISOString()
    });
    
    logger.info(`Offer ${offerId} saved by user ${socket.user.email}`);
    
  } catch (error) {
    logger.error('Failed to handle offer save:', error);
    socket.emit('error', { message: 'Failed to save offer' });
  }
};

// Handle offer share
const handleOfferShare = async (socket, data) => {
  try {
    const { offerId, shareMethod } = data;
    
    if (!offerId || !shareMethod) {
      socket.emit('error', { message: 'Offer ID and share method required' });
      return;
    }
    
    // Increment offer share count
    await prisma.offer.update({
      where: { id: offerId },
      data: {
        shares: {
          increment: 1
        }
      }
    });
    
    // Log offer share for analytics
    await prisma.auditLog.create({
      data: {
        entityType: 'OFFER',
        entityId: offerId,
        action: 'SHARE',
        performedBy: socket.user.id,
        metadata: {
          shareMethod: shareMethod,
          timestamp: new Date().toISOString()
        }
      }
    });
    
    socket.emit('offer_shared', {
      offerId: offerId,
      shareMethod: shareMethod,
      message: 'Offer shared successfully',
      timestamp: new Date().toISOString()
    });
    
    logger.info(`Offer ${offerId} shared by user ${socket.user.email} via ${shareMethod}`);
    
  } catch (error) {
    logger.error('Failed to handle offer share:', error);
    socket.emit('error', { message: 'Failed to share offer' });
  }
};

// Handle check-in request
const handleCheckinRequest = async (socket, data, io) => {
  try {
    const { restaurantId, location, photo } = data;
    
    if (!restaurantId || !location) {
      socket.emit('error', { message: 'Restaurant ID and location required' });
      return;
    }
    
    // Validate check-in location
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { coordinates: true }
    });
    
    if (!restaurant) {
      socket.emit('error', { message: 'Restaurant not found' });
      return;
    }
    
    // Calculate distance between user and restaurant
    const distance = calculateDistance(
      location.lat, location.lng,
      restaurant.coordinates.lat, restaurant.coordinates.lng
    );
    
    // Check if user is within reasonable distance (e.g., 100 meters)
    if (distance > 0.1) {
      socket.emit('error', { message: 'You must be at the restaurant to check in' });
      return;
    }
    
    // Check if user already checked in today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existingCheckin = await prisma.checkIn.findFirst({
      where: {
        userId: socket.user.id,
        restaurantId: restaurantId,
        createdAt: {
          gte: today
        }
      }
    });
    
    if (existingCheckin) {
      socket.emit('error', { message: 'You have already checked in today' });
      return;
    }
    
    // Create check-in record
    const checkin = await prisma.checkIn.create({
      data: {
        userId: socket.user.id,
        restaurantId: restaurantId,
        location: location,
        pointsEarned: 50, // Default points for check-in
        isVerified: true
      }
    });
    
    // Award points to user
    await prisma.user.update({
      where: { id: socket.user.id },
      data: {
        points: {
          increment: 50
        },
        totalPointsEarned: {
          increment: 50
        }
      }
    });
    
    // Create points transaction
    await prisma.pointsTransaction.create({
      data: {
        userId: socket.user.id,
        type: 'EARNED',
        amount: 50,
        source: 'CHECK_IN',
        sourceId: checkin.id,
        description: 'Check-in at restaurant'
      }
    });
    
    // Send success response
    socket.emit('checkin_success', {
      checkinId: checkin.id,
      pointsEarned: 50,
      message: 'Check-in successful! You earned 50 points.',
      timestamp: new Date().toISOString()
    });
    
    // Notify restaurant (if they have real-time enabled)
    io.to(`restaurant:${restaurantId}`).emit('user_checkin', {
      userId: socket.user.id,
      userName: `${socket.user.firstName} ${socket.user.lastName}`,
      timestamp: new Date().toISOString()
    });
    
    logger.info(`User ${socket.user.email} checked in at restaurant ${restaurantId}`);
    
  } catch (error) {
    logger.error('Failed to handle check-in request:', error);
    socket.emit('error', { message: 'Check-in failed' });
  }
};

// Handle chat message
const handleChatMessage = async (socket, data, io) => {
  try {
    const { recipientId, message, type = 'text' } = data;
    
    if (!recipientId || !message) {
      socket.emit('error', { message: 'Recipient ID and message required' });
      return;
    }
    
    // Check if recipient is online
    const recipientSocketId = await cache.get(`socket:${recipientId}`);
    
    if (recipientSocketId) {
      // Send message to recipient
      io.to(recipientSocketId).emit('chat_message', {
        senderId: socket.user.id,
        senderName: `${socket.user.firstName} ${socket.user.lastName}`,
        message: message,
        type: type,
        timestamp: new Date().toISOString()
      });
      
      // Send confirmation to sender
      socket.emit('message_sent', {
        recipientId: recipientId,
        message: message,
        timestamp: new Date().toISOString()
      });
    } else {
      // Store message for offline user
      await storeOfflineMessage(recipientId, socket.user.id, message, type);
      
      socket.emit('message_stored', {
        recipientId: recipientId,
        message: 'Message stored for offline user',
        timestamp: new Date().toISOString()
      });
    }
    
    logger.info(`Chat message sent from ${socket.user.email} to ${recipientId}`);
    
  } catch (error) {
    logger.error('Failed to handle chat message:', error);
    socket.emit('error', { message: 'Failed to send message' });
  }
};

// Handle preferences update
const handlePreferencesUpdate = async (socket, data) => {
  try {
    const { preferences } = data;
    
    if (!preferences) {
      socket.emit('error', { message: 'Preferences data required' });
      return;
    }
    
    // Update user preferences
    await prisma.user.update({
      where: { id: socket.user.id },
      data: preferences
    });
    
    socket.emit('preferences_updated', {
      message: 'Preferences updated successfully',
      timestamp: new Date().toISOString()
    });
    
    logger.info(`User ${socket.user.email} updated preferences`);
    
  } catch (error) {
    logger.error('Failed to handle preferences update:', error);
    socket.emit('error', { message: 'Failed to update preferences' });
  }
};

// Handle notification read
const handleNotificationRead = async (socket, data) => {
  try {
    const { notificationId } = data;
    
    if (!notificationId) {
      socket.emit('error', { message: 'Notification ID required' });
      return;
    }
    
    // Mark notification as read
    await prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });
    
    socket.emit('notification_marked_read', {
      notificationId: notificationId,
      message: 'Notification marked as read',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Failed to handle notification read:', error);
    socket.emit('error', { message: 'Failed to mark notification as read' });
  }
};

// Handle user activity
const handleUserActivity = async (socket, data) => {
  try {
    const { activityType, metadata } = data;
    
    if (!activityType) {
      socket.emit('error', { message: 'Activity type required' });
      return;
    }
    
    // Log user activity
    await prisma.auditLog.create({
      data: {
        entityType: 'USER',
        entityId: socket.user.id,
        action: activityType.toUpperCase(),
        performedBy: socket.user.id,
        ipAddress: socket.handshake.address,
        metadata: {
          ...metadata,
          timestamp: new Date().toISOString()
        }
      }
    });
    
    logger.info(`User activity logged: ${activityType} by ${socket.user.email}`);
    
  } catch (error) {
    logger.error('Failed to handle user activity:', error);
  }
};

// Handle restaurant search
const handleRestaurantSearch = async (socket, data, io) => {
  try {
    const { query, location, filters } = data;
    
    // Perform restaurant search
    const restaurants = await searchRestaurants(query, location, filters);
    
    // Send search results
    socket.emit('restaurant_search_results', {
      query: query,
      results: restaurants,
      count: restaurants.length,
      timestamp: new Date().toISOString()
    });
    
    logger.info(`Restaurant search performed by ${socket.user.email}: ${query}`);
    
  } catch (error) {
    logger.error('Failed to handle restaurant search:', error);
    socket.emit('error', { message: 'Search failed' });
  }
};

// Handle offer discovery
const handleOfferDiscovery = async (socket, data, io) => {
  try {
    const { location, radius, filters } = data;
    
    // Discover offers in the area
    const offers = await discoverOffers(location, radius, filters);
    
    // Send discovered offers
    socket.emit('offers_discovered', {
      location: location,
      radius: radius,
      offers: offers,
      count: offers.length,
      timestamp: new Date().toISOString()
    });
    
    logger.info(`Offer discovery performed by ${socket.user.email} at ${location.lat}, ${location.lng}`);
    
  } catch (error) {
    logger.error('Failed to handle offer discovery:', error);
    socket.emit('error', { message: 'Offer discovery failed' });
  }
};

// Handle friend location sharing
const handleFriendLocation = async (socket, data, io) => {
  try {
    const { friendId, location, shareDuration } = data;
    
    if (!friendId || !location) {
      socket.emit('error', { message: 'Friend ID and location required' });
      return;
    }
    
    // Check if friend is online
    const friendSocketId = await cache.get(`socket:${friendId}`);
    
    if (friendSocketId) {
      // Share location with friend
      io.to(friendSocketId).emit('friend_location_shared', {
        friendId: socket.user.id,
        friendName: `${socket.user.firstName} ${socket.user.lastName}`,
        location: location,
        shareDuration: shareDuration || 3600000, // 1 hour default
        timestamp: new Date().toISOString()
      });
      
      socket.emit('location_shared', {
        friendId: friendId,
        message: 'Location shared with friend',
        timestamp: new Date().toISOString()
      });
    } else {
      socket.emit('error', { message: 'Friend is not online' });
    }
    
  } catch (error) {
    logger.error('Failed to handle friend location sharing:', error);
    socket.emit('error', { message: 'Failed to share location' });
  }
};

// Handle emergency alert
const handleEmergencyAlert = async (socket, data, io) => {
  try {
    const { emergencyType, location, description } = data;
    
    if (!emergencyType || !location) {
      socket.emit('error', { message: 'Emergency type and location required' });
      return;
    }
    
    // Send emergency alert to nearby users
    const locationRoom = getLocationRoom(location);
    socket.to(locationRoom).emit('emergency_alert', {
      emergencyType: emergencyType,
      location: location,
      description: description,
      reportedBy: socket.user.id,
      reporterName: `${socket.user.firstName} ${socket.user.lastName}`,
      timestamp: new Date().toISOString()
    });
    
    // Send confirmation to sender
    socket.emit('emergency_alert_sent', {
      message: 'Emergency alert sent to nearby users',
      timestamp: new Date().toISOString()
    });
    
    logger.info(`Emergency alert sent by ${socket.user.email}: ${emergencyType}`);
    
  } catch (error) {
    logger.error('Failed to handle emergency alert:', error);
    socket.emit('error', { message: 'Failed to send emergency alert' });
  }
};

// Handle payment status
const handlePaymentStatus = async (socket, data) => {
  try {
    const { paymentId, status } = data;
    
    // Update payment status
    // This would typically be handled by webhooks, but can be used for real-time updates
    
    socket.emit('payment_status_updated', {
      paymentId: paymentId,
      status: status,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Failed to handle payment status:', error);
  }
};

// Handle subscription update
const handleSubscriptionUpdate = async (socket, data) => {
  try {
    const { subscriptionId, status, plan } = data;
    
    // Update subscription status
    // This would typically be handled by webhooks
    
    socket.emit('subscription_updated', {
      subscriptionId: subscriptionId,
      status: status,
      plan: plan,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Failed to handle subscription update:', error);
  }
};

// Handle achievement unlock
const handleAchievementUnlock = async (socket, data, io) => {
  try {
    const { achievementId, achievementName, pointsReward } = data;
    
    // Award achievement to user
    await prisma.userAchievement.create({
      data: {
        userId: socket.user.id,
        achievementId: achievementId
      }
    });
    
    // Award bonus points
    if (pointsReward > 0) {
      await prisma.user.update({
        where: { id: socket.user.id },
        data: {
          points: {
            increment: pointsReward
          }
        }
      });
      
      await prisma.pointsTransaction.create({
        data: {
          userId: socket.user.id,
          type: 'EARNED',
          amount: pointsReward,
          source: 'ACHIEVEMENT',
          sourceId: achievementId,
          description: `Achievement unlocked: ${achievementName}`
        }
      });
    }
    
    // Send achievement notification
    socket.emit('achievement_unlocked', {
      achievementId: achievementId,
      achievementName: achievementName,
      pointsReward: pointsReward,
      message: `Congratulations! You unlocked: ${achievementName}`,
      timestamp: new Date().toISOString()
    });
    
    // Notify friends (if implemented)
    // This could send notifications to user's friends about the achievement
    
    logger.info(`Achievement unlocked by ${socket.user.email}: ${achievementName}`);
    
  } catch (error) {
    logger.error('Failed to handle achievement unlock:', error);
    socket.emit('error', { message: 'Failed to unlock achievement' });
  }
};

// Handle points update
const handlePointsUpdate = async (socket, data) => {
  try {
    const { points, source, description } = data;
    
    // Update user points
    await prisma.user.update({
      where: { id: socket.user.id },
      data: {
        points: {
          increment: points
        }
      }
    });
    
    // Create points transaction
    await prisma.pointsTransaction.create({
      data: {
        userId: socket.user.id,
        type: points > 0 ? 'EARNED' : 'REDEEMED',
        amount: Math.abs(points),
        source: source,
        description: description
      }
    });
    
    // Send points update notification
    socket.emit('points_updated', {
      points: points,
      source: source,
      description: description,
      newBalance: socket.user.points + points,
      timestamp: new Date().toISOString()
    });
    
    logger.info(`Points updated for ${socket.user.email}: ${points} (${source})`);
    
  } catch (error) {
    logger.error('Failed to handle points update:', error);
    socket.emit('error', { message: 'Failed to update points' });
  }
};

// Handle restaurant status changes
const handleRestaurantStatus = async (socket, data, io) => {
  try {
    const { restaurantId, status, reason } = data;
    
    // Update restaurant status
    await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        isActive: status === 'active',
        suspensionReason: reason || null
      }
    });
    
    // Notify users in the area
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { coordinates: true }
    });
    
    if (restaurant && restaurant.coordinates) {
      const locationRoom = getLocationRoom(restaurant.coordinates);
      io.to(locationRoom).emit('restaurant_status_changed', {
        restaurantId: restaurantId,
        status: status,
        reason: reason,
        timestamp: new Date().toISOString()
      });
    }
    
    logger.info(`Restaurant ${restaurantId} status changed to ${status} by ${socket.user.email}`);
    
  } catch (error) {
    logger.error('Failed to handle restaurant status change:', error);
    socket.emit('error', { message: 'Failed to update restaurant status' });
  }
};

// Handle offer quantity updates
const handleOfferQuantity = async (socket, data, io) => {
  try {
    const { offerId, newQuantity, reason } = data;
    
    // Update offer quantity
    await prisma.offer.update({
      where: { id: offerId },
      data: {
        maxRedemptions: newQuantity
      }
    });
    
    // Notify users who saved this offer
    // This would require additional implementation to track saved offers
    
    socket.emit('offer_quantity_updated', {
      offerId: offerId,
      newQuantity: newQuantity,
      reason: reason,
      timestamp: new Date().toISOString()
    });
    
    logger.info(`Offer ${offerId} quantity updated to ${newQuantity} by ${socket.user.email}`);
    
  } catch (error) {
    logger.error('Failed to handle offer quantity update:', error);
    socket.emit('error', { message: 'Failed to update offer quantity' });
  }
};

// Handle user feedback
const handleUserFeedback = async (socket, data) => {
  try {
    const { feedbackType, message, rating } = data;
    
    if (!feedbackType || !message) {
      socket.emit('error', { message: 'Feedback type and message required' });
      return;
    }
    
    // Store user feedback
    // This could be stored in a feedback table or sent to a feedback service
    
    socket.emit('feedback_received', {
      feedbackType: feedbackType,
      message: 'Thank you for your feedback!',
      timestamp: new Date().toISOString()
    });
    
    logger.info(`User feedback received from ${socket.user.email}: ${feedbackType}`);
    
  } catch (error) {
    logger.error('Failed to handle user feedback:', error);
    socket.emit('error', { message: 'Failed to submit feedback' });
  }
};

// Handle health check
const handleHealthCheck = async (socket) => {
  try {
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      user: {
        id: socket.user.id,
        email: socket.user.email,
        tier: socket.user.currentTier
      },
      connection: {
        id: socket.id,
        connected: socket.connected,
        rooms: Array.from(socket.rooms)
      }
    };
    
    socket.emit('health_status', healthStatus);
    
  } catch (error) {
    logger.error('Failed to handle health check:', error);
    socket.emit('error', { message: 'Health check failed' });
  }
};

// Helper functions
const getLocationRoom = (location) => {
  // Create a location-based room name
  const lat = Math.floor(location.lat * 100) / 100;
  const lng = Math.floor(location.lng * 100) / 100;
  return `location:${lat}:${lng}`;
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const sendUserData = async (socket) => {
  try {
    // Get user's current data
    const user = await prisma.user.findUnique({
      where: { id: socket.user.id },
      select: {
        points: true,
        currentTier: true,
        streakDays: true,
        achievements: {
          include: {
            achievement: true
          }
        }
      }
    });
    
    socket.emit('user_data', {
      points: user.points,
      tier: user.currentTier,
      streakDays: user.streakDays,
      achievements: user.achievements,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Failed to send user data:', error);
  }
};

const sendNearbyOffers = async (socket, location) => {
  try {
    // Find offers near the user's location
    const offers = await prisma.offer.findMany({
      where: {
        isActive: true,
        isApproved: true,
        validUntil: {
          gt: new Date()
        }
      },
      include: {
        restaurant: {
          select: {
            id: true,
            businessName: true,
            coordinates: true
          }
        }
      }
    });
    
    // Filter offers by distance
    const nearbyOffers = offers.filter(offer => {
      if (!offer.restaurant.coordinates) return false;
      
      const distance = calculateDistance(
        location.lat, location.lng,
        offer.restaurant.coordinates.lat, offer.restaurant.coordinates.lng
      );
      
      return distance <= (socket.user.locationRadius || 5); // Default 5km radius
    });
    
    socket.emit('nearby_offers', {
      offers: nearbyOffers,
      count: nearbyOffers.length,
      location: location,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Failed to send nearby offers:', error);
  }
};

const storeOfflineMessage = async (recipientId, senderId, message, type) => {
  try {
    // Store message for offline user
    // This could be stored in a database table or Redis
    const messageKey = `offline_message:${recipientId}:${Date.now()}`;
    await cache.set(messageKey, {
      senderId: senderId,
      message: message,
      type: type,
      timestamp: new Date().toISOString()
    }, 7 * 24 * 60 * 60); // 7 days TTL
    
  } catch (error) {
    logger.error('Failed to store offline message:', error);
  }
};

const searchRestaurants = async (query, location, filters) => {
  try {
    // Implement restaurant search logic
    // This would typically involve database queries with filters
    return [];
  } catch (error) {
    logger.error('Failed to search restaurants:', error);
    return [];
  }
};

const discoverOffers = async (location, radius, filters) => {
  try {
    // Implement offer discovery logic
    // This would typically involve database queries with location-based filtering
    return [];
  } catch (error) {
    logger.error('Failed to discover offers:', error);
    return [];
  }
};

// Export functions for external use
module.exports = {
  setupSocketIO
};

