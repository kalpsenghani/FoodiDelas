const { prisma } = require('../../config/database');
const { cache } = require('../../config/redis');
const logger = require('../../utils/logger');

// Process push notification jobs from the queue
const processPushNotificationJob = async (job) => {
  try {
    const { userId, title, message, data, priority, scheduledFor } = job.data;
    
    logger.info(`Processing push notification job ${job.id}`, {
      userId,
      title,
      priority,
      scheduledFor
    });
    
    // Check if notification is scheduled for future delivery
    if (scheduledFor && new Date(scheduledFor) > new Date()) {
      logger.info(`Push notification job ${job.id} scheduled for future delivery: ${scheduledFor}`);
      return { status: 'scheduled', scheduledFor };
    }
    
    // Get user's notification settings
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        notificationSettings: true,
        isActive: true
      }
    });
    
    if (!user || !user.isActive) {
      logger.warn(`User ${userId} not found or inactive, skipping push notification`);
      return { status: 'skipped', reason: 'user_inactive' };
    }
    
    // Check if user has push notifications enabled
    const notificationSettings = user.notificationSettings || {};
    if (notificationSettings.pushNotifications === false) {
      logger.info(`Push notifications disabled for user ${userId}`);
      return { status: 'skipped', reason: 'push_disabled' };
    }
    
    // Create notification record in database
    const notification = await prisma.notification.create({
      data: {
        userId,
        type: 'PUSH',
        title,
        message,
        data: data || {},
        isRead: false
      }
    });
    
    // Send push notification (this would integrate with FCM, APNS, etc.)
    const pushResult = await sendPushNotification(userId, {
      title,
      message,
      data: {
        ...data,
        notificationId: notification.id
      },
      priority
    });
    
    // Update notification with delivery status
    await prisma.notification.update({
      where: { id: notification.id },
      data: {
        pushSent: true,
        data: {
          ...notification.data,
          pushResult
        }
      }
    });
    
    logger.info(`Push notification job ${job.id} completed successfully`, {
      notificationId: notification.id,
      userId,
      pushResult
    });
    
    return {
      status: 'completed',
      notificationId: notification.id,
      pushResult
    };
    
  } catch (error) {
    logger.error(`Push notification job ${job.id} failed:`, error);
    
    if (job.attemptsMade < job.opts.attempts) {
      throw error; // Trigger retry
    } else {
      return {
        status: 'failed',
        error: error.message,
        attempts: job.attemptsMade
      };
    }
  }
};

// Process bulk notification jobs
const processBulkNotificationJob = async (job) => {
  try {
    const { notifications, batchSize = 50 } = job.data;
    
    logger.info(`Processing bulk notification job ${job.id}`, {
      totalNotifications: notifications.length,
      batchSize
    });
    
    const results = {
      total: notifications.length,
      successful: 0,
      failed: 0,
      skipped: 0,
      errors: []
    };
    
    // Process notifications in batches
    for (let i = 0; i < notifications.length; i += batchSize) {
      const batch = notifications.slice(i, i + batchSize);
      
      // Update job progress
      const progress = Math.round((i / notifications.length) * 100);
      await job.progress(progress);
      
      // Process batch concurrently
      const batchPromises = batch.map(async (notificationData, batchIndex) => {
        try {
          const result = await processSingleNotification(notificationData);
          
          if (result.status === 'completed') {
            results.successful++;
          } else if (result.status === 'skipped') {
            results.skipped++;
          } else {
            results.failed++;
          }
          
          return { success: true, index: i + batchIndex, result };
        } catch (error) {
          results.failed++;
          results.errors.push({
            index: i + batchIndex,
            error: error.message,
            notificationData
          });
          return { success: false, index: i + batchIndex, error: error.message };
        }
      });
      
      await Promise.all(batchPromises);
      
      // Add delay between batches
      if (i + batchSize < notifications.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    // Update final progress
    await job.progress(100);
    
    logger.info(`Bulk notification job ${job.id} completed`, results);
    
    return {
      status: 'completed',
      results
    };
    
  } catch (error) {
    logger.error(`Bulk notification job ${job.id} failed:`, error);
    
    if (job.attemptsMade < job.opts.attempts) {
      throw error; // Trigger retry
    } else {
      return {
        status: 'failed',
        error: error.message,
        attempts: job.attemptsMade
      };
    }
  }
};

// Process scheduled notification jobs
const processScheduledNotificationJob = async (job) => {
  try {
    const { notificationData, scheduledFor } = job.data;
    
    logger.info(`Processing scheduled notification job ${job.id}`, {
      scheduledFor,
      userId: notificationData.userId
    });
    
    // Check if it's time to send the notification
    const now = new Date();
    const scheduledTime = new Date(scheduledFor);
    
    if (now < scheduledTime) {
      // Reschedule for later
      const delay = scheduledTime.getTime() - now.getTime();
      await job.retry({ delay });
      
      return {
        status: 'rescheduled',
        scheduledFor,
        delay
      };
    }
    
    // Process the notification
    const result = await processSingleNotification(notificationData);
    
    logger.info(`Scheduled notification job ${job.id} completed successfully`, {
      userId: notificationData.userId,
      result
    });
    
    return {
      status: 'completed',
      result
    };
    
  } catch (error) {
    logger.error(`Scheduled notification job ${job.id} failed:`, error);
    
    if (job.attemptsMade < job.opts.attempts) {
      throw error; // Trigger retry
    } else {
      return {
        status: 'failed',
        error: error.message,
        attempts: job.attemptsMade
      };
    }
  }
};

// Process offer alert notification jobs
const processOfferAlertJob = async (job) => {
  try {
    const { userId, offerId, offerData, alertType } = job.data;
    
    logger.info(`Processing offer alert job ${job.id}`, {
      userId,
      offerId,
      alertType
    });
    
    // Get user's notification preferences
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        notificationSettings: true,
        defaultLocation: true,
        locationRadius: true
      }
    });
    
    if (!user) {
      logger.warn(`User ${userId} not found, skipping offer alert`);
      return { status: 'skipped', reason: 'user_not_found' };
    }
    
    // Check if user wants offer alerts
    const notificationSettings = user.notificationSettings || {};
    if (notificationSettings.offerAlerts === false) {
      logger.info(`Offer alerts disabled for user ${userId}`);
      return { status: 'skipped', reason: 'offer_alerts_disabled' };
    }
    
    // Create offer alert notification
    const notification = await prisma.notification.create({
      data: {
        userId,
        type: 'OFFER_ALERT',
        title: `New ${alertType} Offer!`,
        message: `${offerData.title} - ${offerData.description}`,
        data: {
          offerId,
          offerData,
          alertType
        },
        isRead: false
      }
    });
    
    // Send push notification
    const pushResult = await sendPushNotification(userId, {
      title: `New ${alertType} Offer!`,
      message: `${offerData.title} - ${offerData.description}`,
      data: {
        offerId,
        notificationId: notification.id,
        type: 'OFFER_ALERT'
      },
      priority: 'high'
    });
    
    // Update notification with delivery status
    await prisma.notification.update({
      where: { id: notification.id },
      data: {
        pushSent: true,
        data: {
          ...notification.data,
          pushResult
        }
      }
    });
    
    logger.info(`Offer alert job ${job.id} completed successfully`, {
      notificationId: notification.id,
      userId,
      offerId
    });
    
    return {
      status: 'completed',
      notificationId: notification.id,
      pushResult
    };
    
  } catch (error) {
    logger.error(`Offer alert job ${job.id} failed:`, error);
    
    if (job.attemptsMade < job.opts.attempts) {
      throw error; // Trigger retry
    } else {
      return {
        status: 'failed',
        error: error.message,
        attempts: job.attemptsMade
      };
    }
  }
};

// Process achievement notification jobs
const processAchievementNotificationJob = async (job) => {
  try {
    const { userId, achievementId, achievementData } = job.data;
    
    logger.info(`Processing achievement notification job ${job.id}`, {
      userId,
      achievementId
    });
    
    // Get user's notification preferences
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        notificationSettings: true
      }
    });
    
    if (!user) {
      logger.warn(`User ${userId} not found, skipping achievement notification`);
      return { status: 'skipped', reason: 'user_not_found' };
    }
    
    // Check if user wants achievement notifications
    const notificationSettings = user.notificationSettings || {};
    if (notificationSettings.achievements === false) {
      logger.info(`Achievement notifications disabled for user ${userId}`);
      return { status: 'skipped', reason: 'achievement_notifications_disabled' };
    }
    
    // Create achievement notification
    const notification = await prisma.notification.create({
      data: {
        userId,
        type: 'ACHIEVEMENT',
        title: 'Achievement Unlocked! 🎉',
        message: `Congratulations! You unlocked: ${achievementData.name}`,
        data: {
          achievementId,
          achievementData
        },
        isRead: false
      }
    });
    
    // Send push notification
    const pushResult = await sendPushNotification(userId, {
      title: 'Achievement Unlocked! 🎉',
      message: `Congratulations! You unlocked: ${achievementData.name}`,
      data: {
        achievementId,
        notificationId: notification.id,
        type: 'ACHIEVEMENT'
      },
      priority: 'high'
    });
    
    // Update notification with delivery status
    await prisma.notification.update({
      where: { id: notification.id },
      data: {
        pushSent: true,
        data: {
          ...notification.data,
          pushResult
        }
      }
    });
    
    logger.info(`Achievement notification job ${job.id} completed successfully`, {
      notificationId: notification.id,
      userId,
      achievementId
    });
    
    return {
      status: 'completed',
      notificationId: notification.id,
      pushResult
    };
    
  } catch (error) {
    logger.error(`Achievement notification job ${job.id} failed:`, error);
    
    if (job.attemptsMade < job.opts.attempts) {
      throw error; // Trigger retry
    } else {
      return {
        status: 'failed',
        error: error.message,
        attempts: job.attemptsMade
      };
    }
  }
};

// Process notification cleanup jobs
const processNotificationCleanupJob = async (job) => {
  try {
    const { daysOld = 90, maxNotifications = 1000 } = job.data;
    
    logger.info(`Processing notification cleanup job ${job.id}`, {
      daysOld,
      maxNotifications
    });
    
    // Calculate cutoff date
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    // Get notifications to clean up
    const notificationsToDelete = await prisma.notification.findMany({
      where: {
        createdAt: {
          lt: cutoffDate
        },
        isRead: true
      },
      select: {
        id: true
      },
      take: maxNotifications
    });
    
    if (notificationsToDelete.length > 0) {
      // Delete old notifications
      await prisma.notification.deleteMany({
        where: {
          id: {
            in: notificationsToDelete.map(n => n.id)
          }
        }
      });
      
      logger.info(`Deleted ${notificationsToDelete.length} old notifications`);
    }
    
    const cleanupResult = {
      deletedCount: notificationsToDelete.length,
      daysOld,
      maxNotifications
    };
    
    logger.info(`Notification cleanup job ${job.id} completed successfully`, cleanupResult);
    
    return {
      status: 'completed',
      cleanupResult
    };
    
  } catch (error) {
    logger.error(`Notification cleanup job ${job.id} failed:`, error);
    
    if (job.attemptsMade < job.opts.attempts) {
      throw error; // Trigger retry
    } else {
      return {
        status: 'failed',
        error: error.message,
        attempts: job.attemptsMade
      };
    }
  }
};

// Helper function to process a single notification
const processSingleNotification = async (notificationData) => {
  const { userId, title, message, data, type = 'SYSTEM' } = notificationData;
  
  // Create notification record
  const notification = await prisma.notification.create({
    data: {
      userId,
      type,
      title,
      message,
      data: data || {},
      isRead: false
    }
  });
  
  // Send push notification
  const pushResult = await sendPushNotification(userId, {
    title,
    message,
    data: {
      ...data,
      notificationId: notification.id
    }
  });
  
  // Update notification with delivery status
  await prisma.notification.update({
    where: { id: notification.id },
    data: {
      pushSent: true,
      data: {
        ...notification.data,
        pushResult
      }
    }
  });
  
  return {
    status: 'completed',
    notificationId: notification.id,
    pushResult
  };
};

// Helper function to send push notification (placeholder)
const sendPushNotification = async (userId, notificationData) => {
  try {
    // This would integrate with Firebase Cloud Messaging (FCM) for Android
    // and Apple Push Notification Service (APNS) for iOS
    
    // For now, we'll simulate sending a push notification
    logger.info(`Sending push notification to user ${userId}`, notificationData);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Return mock result
    return {
      success: true,
      messageId: `push_${Date.now()}_${userId}`,
      status: 'sent',
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    logger.error(`Failed to send push notification to user ${userId}:`, error);
    throw error;
  }
};

// Export processors
module.exports = {
  processPushNotificationJob,
  processBulkNotificationJob,
  processScheduledNotificationJob,
  processOfferAlertJob,
  processAchievementNotificationJob,
  processNotificationCleanupJob
};

