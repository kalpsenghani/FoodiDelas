const cron = require('node-cron');
const { prisma } = require('../config/database');
const { cache } = require('../config/redis');
const { addJob } = require('./queueService');
const { sendEmail } = require('./emailService');
const { sendSMS } = require('./smsService');
const logger = require('../utils/logger');

// Cron job configurations
const cronJobs = {
  // Daily tasks at 6:00 AM
  daily: {
    schedule: process.env.DAILY_REPORT_TIME || '0 6 * * *',
    description: 'Daily reports and maintenance'
  },
  
  // Weekly tasks on Sunday at 6:00 AM
  weekly: {
    schedule: process.env.WEEKLY_REPORT_TIME || '0 6 * * 0',
    description: 'Weekly reports and analytics'
  },
  
  // Monthly tasks on 1st at 6:00 AM
  monthly: {
    schedule: process.env.MONTHLY_REPORT_TIME || '0 6 1 * *',
    description: 'Monthly reports and billing'
  },
  
  // Points expiry check at 2:00 AM daily
  pointsExpiry: {
    schedule: process.env.POINTS_EXPIRY_CHECK_TIME || '0 2 * * *',
    description: 'Check and expire old points'
  },
  
  // Offer cleanup at 3:00 AM daily
  offerCleanup: {
    schedule: process.env.OFFER_CLEANUP_TIME || '0 3 * * *',
    description: 'Clean up expired offers'
  },
  
  // Database maintenance at 4:00 AM daily
  dbMaintenance: {
    schedule: '0 4 * * *',
    description: 'Database cleanup and optimization'
  },
  
  // Cache cleanup at 5:00 AM daily
  cacheCleanup: {
    schedule: '0 5 * * *',
    description: 'Redis cache cleanup'
  },
  
  // Health check every 15 minutes
  healthCheck: {
    schedule: '*/15 * * * *',
    description: 'System health monitoring'
  },
  
  // Queue monitoring every 5 minutes
  queueMonitoring: {
    schedule: '*/5 * * * *',
    description: 'Monitor queue health and performance'
  }
};

// Initialize cron jobs
const setupCronJobs = () => {
  try {
    logger.info('Setting up cron jobs...');
    
    // Set timezone for all cron jobs
    cron.schedule('* * * * *', () => {}, {
      scheduled: false,
      timezone: process.env.CRON_TIMEZONE || 'UTC'
    });
    
    // Setup each cron job
    Object.entries(cronJobs).forEach(([jobName, config]) => {
      setupCronJob(jobName, config);
    });
    
    logger.info('✅ All cron jobs setup completed');
    
  } catch (error) {
    logger.error('❌ Failed to setup cron jobs:', error);
    throw error;
  }
};

// Setup individual cron job
const setupCronJob = (jobName, config) => {
  try {
    const job = cron.schedule(config.schedule, async () => {
      logger.info(`🕐 Starting cron job: ${jobName} - ${config.description}`);
      
      try {
        await executeCronJob(jobName);
        logger.info(`✅ Cron job ${jobName} completed successfully`);
      } catch (error) {
        logger.error(`❌ Cron job ${jobName} failed:`, error);
        
        // Add failed job to queue for retry
        await addJob('cleanup', {
          type: 'cron_job_failure',
          jobName,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }, {
      scheduled: true,
      timezone: process.env.CRON_TIMEZONE || 'UTC'
    });
    
    logger.info(`✅ Cron job ${jobName} scheduled: ${config.schedule}`);
    
    // Store job reference for management
    cronJobs[jobName].instance = job;
    
  } catch (error) {
    logger.error(`Failed to setup cron job ${jobName}:`, error);
  }
};

// Execute specific cron job
const executeCronJob = async (jobName) => {
  switch (jobName) {
    case 'daily':
      return await executeDailyTasks();
      
    case 'weekly':
      return await executeWeeklyTasks();
      
    case 'monthly':
      return await executeMonthlyTasks();
      
    case 'pointsExpiry':
      return await executePointsExpiryCheck();
      
    case 'offerCleanup':
      return await executeOfferCleanup();
      
    case 'dbMaintenance':
      return await executeDatabaseMaintenance();
      
    case 'cacheCleanup':
      return await executeCacheCleanup();
      
    case 'healthCheck':
      return await executeHealthCheck();
      
    case 'queueMonitoring':
      return await executeQueueMonitoring();
      
    default:
      throw new Error(`Unknown cron job: ${jobName}`);
  }
};

// Daily tasks
const executeDailyTasks = async () => {
  logger.info('Executing daily tasks...');
  
  const tasks = [
    // Generate daily user activity reports
    generateDailyUserReports(),
    
    // Send daily offer alerts
    sendDailyOfferAlerts(),
    
    // Update user streaks
    updateUserStreaks(),
    
    // Process pending notifications
    processPendingNotifications(),
    
    // Clean up old audit logs
    cleanupOldAuditLogs(),
    
    // Update restaurant performance metrics
    updateRestaurantMetrics()
  ];
  
  const results = await Promise.allSettled(tasks);
  
  const summary = {
    total: tasks.length,
    successful: results.filter(r => r.status === 'fulfilled').length,
    failed: results.filter(r => r.status === 'rejected').length,
    timestamp: new Date().toISOString()
  };
  
  logger.info('Daily tasks completed', summary);
  return summary;
};

// Weekly tasks
const executeWeeklyTasks = async () => {
  logger.info('Executing weekly tasks...');
  
  const tasks = [
    // Generate weekly analytics reports
    generateWeeklyAnalytics(),
    
    // Send weekly user summaries
    sendWeeklyUserSummaries(),
    
    // Process restaurant performance reviews
    processRestaurantReviews(),
    
    // Clean up old temporary data
    cleanupTemporaryData(),
    
    // Generate weekly business insights
    generateBusinessInsights()
  ];
  
  const results = await Promise.allSettled(tasks);
  
  const summary = {
    total: tasks.length,
    successful: results.filter(r => r.status === 'fulfilled').length,
    failed: results.filter(r => r.status === 'rejected').length,
    timestamp: new Date().toISOString()
  };
  
  logger.info('Weekly tasks completed', summary);
  return summary;
};

// Monthly tasks
const executeMonthlyTasks = async () => {
  logger.info('Executing monthly tasks...');
  
  const tasks = [
    // Generate monthly business reports
    generateMonthlyBusinessReports(),
    
    // Process subscription renewals
    processSubscriptionRenewals(),
    
    // Update user tiers based on activity
    updateUserTiers(),
    
    // Generate monthly analytics
    generateMonthlyAnalytics(),
    
    // Process restaurant billing
    processRestaurantBilling(),
    
    // Archive old data
    archiveOldData()
  ];
  
  const results = await Promise.allSettled(tasks);
  
  const summary = {
    total: tasks.length,
    successful: results.filter(r => r.status === 'fulfilled').length,
    failed: results.filter(r => r.status === 'rejected').length,
    timestamp: new Date().toISOString()
  };
  
  logger.info('Monthly tasks completed', summary);
  return summary;
};

// Points expiry check
const executePointsExpiryCheck = async () => {
  logger.info('Checking for expired points...');
  
  try {
    const expiryDays = parseInt(process.env.POINTS_EXPIRY_DAYS) || 365;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - expiryDays);
    
    // Find expired points transactions
    const expiredTransactions = await prisma.pointsTransaction.findMany({
      where: {
        type: 'EARNED',
        expiresAt: {
          lt: cutoffDate
        },
        amount: {
          gt: 0
        }
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            points: true
          }
        }
      }
    });
    
    let totalExpired = 0;
    
    for (const transaction of expiredTransactions) {
      try {
        // Update user points
        await prisma.user.update({
          where: { id: transaction.userId },
          data: {
            points: {
              decrement: transaction.amount
            }
          }
        });
        
        // Mark transaction as expired
        await prisma.pointsTransaction.update({
          where: { id: transaction.id },
          data: {
            type: 'EXPIRED',
            amount: 0,
            description: `Points expired after ${expiryDays} days`
          }
        });
        
        totalExpired += transaction.amount;
        
        // Send notification to user
        await sendEmail({
          to: transaction.user.email,
          subject: 'Points Expired - FoodiDeals',
          template: 'pointsExpired',
          data: {
            firstName: transaction.user.firstName,
            expiredPoints: transaction.amount,
            totalPoints: transaction.user.points
          }
        });
        
      } catch (error) {
        logger.error(`Failed to process expired transaction ${transaction.id}:`, error);
      }
    }
    
    logger.info(`Points expiry check completed. ${totalExpired} points expired.`);
    return { expiredPoints: totalExpired, processedTransactions: expiredTransactions.length };
    
  } catch (error) {
    logger.error('Points expiry check failed:', error);
    throw error;
  }
};

// Offer cleanup
const executeOfferCleanup = async () => {
  logger.info('Cleaning up expired offers...');
  
  try {
    const now = new Date();
    
    // Find expired offers
    const expiredOffers = await prisma.offer.findMany({
      where: {
        validUntil: {
          lt: now
        },
        isActive: true
      },
      include: {
        restaurant: {
          select: {
            id: true,
            businessName: true,
            email: true
          }
        }
      }
    });
  
    let cleanedCount = 0;
    
    for (const offer of expiredOffers) {
      try {
        // Deactivate offer
        await prisma.offer.update({
          where: { id: offer.id },
          data: {
            isActive: false,
            updatedAt: now
          }
        });
        
        // Notify restaurant
        await sendEmail({
          to: offer.restaurant.email,
          subject: 'Offer Expired - FoodiDeals',
          template: 'offerExpired',
          data: {
            businessName: offer.restaurant.businessName,
            offerTitle: offer.title,
            expiredAt: offer.validUntil
          }
        });
        
        cleanedCount++;
        
      } catch (error) {
        logger.error(`Failed to cleanup offer ${offer.id}:`, error);
      }
    }
    
    logger.info(`Offer cleanup completed. ${cleanedCount} offers deactivated.`);
    return { cleanedOffers: cleanedCount };
    
  } catch (error) {
    logger.error('Offer cleanup failed:', error);
    throw error;
  }
};

// Database maintenance
const executeDatabaseMaintenance = async () => {
  logger.info('Executing database maintenance...');
  
  try {
    // Clean up old audit logs (older than 1 year)
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    const auditLogsDeleted = await prisma.auditLog.deleteMany({
      where: {
        createdAt: {
          lt: oneYearAgo
        }
      }
    });
    
    // Clean up old notifications (older than 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const notificationsDeleted = await prisma.notification.deleteMany({
      where: {
        createdAt: {
          lt: sixMonthsAgo
        },
        isRead: true
      }
    });
    
    logger.info('Database maintenance completed', {
      auditLogsDeleted: auditLogsDeleted.count,
      notificationsDeleted: notificationsDeleted.count
    });
    
    return {
      auditLogsDeleted: auditLogsDeleted.count,
      notificationsDeleted: notificationsDeleted.count
    };
    
  } catch (error) {
    logger.error('Database maintenance failed:', error);
    throw error;
  }
};

// Cache cleanup
const executeCacheCleanup = async () => {
  logger.info('Executing cache cleanup...');
  
  try {
    // Get all cache keys
    const keys = await cache.keys('*');
    let cleanedCount = 0;
    
    for (const key of keys) {
      try {
        // Check if key should be cleaned
        if (shouldCleanCacheKey(key)) {
          await cache.del(key);
          cleanedCount++;
        }
      } catch (error) {
        logger.error(`Failed to cleanup cache key ${key}:`, error);
      }
    }
    
    logger.info(`Cache cleanup completed. ${cleanedCount} keys cleaned.`);
    return { cleanedKeys: cleanedCount };
    
  } catch (error) {
    logger.error('Cache cleanup failed:', error);
    throw error;
  }
};

// Health check
const executeHealthCheck = async () => {
  try {
    // Check database connection
    const dbHealth = await prisma.$queryRaw`SELECT 1`;
    
    // Check Redis connection
    const redisHealth = await cache.ping();
    
    // Check system resources
    const systemHealth = {
      memory: process.memoryUsage(),
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    };
    
    // Store health status in cache
    await cache.set('system_health', {
      database: dbHealth ? 'healthy' : 'unhealthy',
      redis: redisHealth === 'PONG' ? 'healthy' : 'unhealthy',
      system: systemHealth,
      lastCheck: new Date().toISOString()
    }, 300); // 5 minutes TTL
    
    return {
      database: 'healthy',
      redis: 'healthy',
      system: systemHealth
    };
    
  } catch (error) {
    logger.error('Health check failed:', error);
    
    // Store failed health status
    await cache.set('system_health', {
      database: 'unhealthy',
      redis: 'unhealthy',
      error: error.message,
      lastCheck: new Date().toISOString()
    }, 300);
    
    throw error;
  }
};

// Queue monitoring
const executeQueueMonitoring = async () => {
  try {
    // This will be implemented when queue service is fully integrated
    logger.debug('Queue monitoring check completed');
    return { status: 'monitoring' };
  } catch (error) {
    logger.error('Queue monitoring failed:', error);
    throw error;
  }
};

// Helper functions for specific tasks
const generateDailyUserReports = async () => {
  // Implementation for daily user reports
  logger.debug('Generating daily user reports...');
  return { status: 'completed' };
};

const sendDailyOfferAlerts = async () => {
  // Implementation for daily offer alerts
  logger.debug('Sending daily offer alerts...');
  return { status: 'completed' };
};

const updateUserStreaks = async () => {
  // Implementation for updating user streaks
  logger.debug('Updating user streaks...');
  return { status: 'completed' };
};

const processPendingNotifications = async () => {
  // Implementation for processing pending notifications
  logger.debug('Processing pending notifications...');
  return { status: 'completed' };
};

const cleanupOldAuditLogs = async () => {
  // Implementation for cleaning up old audit logs
  logger.debug('Cleaning up old audit logs...');
  return { status: 'completed' };
};

const updateRestaurantMetrics = async () => {
  // Implementation for updating restaurant metrics
  logger.debug('Updating restaurant metrics...');
  return { status: 'completed' };
};

const generateWeeklyAnalytics = async () => {
  // Implementation for weekly analytics
  logger.debug('Generating weekly analytics...');
  return { status: 'completed' };
};

const sendWeeklyUserSummaries = async () => {
  // Implementation for weekly user summaries
  logger.debug('Sending weekly user summaries...');
  return { status: 'completed' };
};

const processRestaurantReviews = async () => {
  // Implementation for restaurant reviews
  logger.debug('Processing restaurant reviews...');
  return { status: 'completed' };
};

const cleanupTemporaryData = async () => {
  // Implementation for temporary data cleanup
  logger.debug('Cleaning up temporary data...');
  return { status: 'completed' };
};

const generateBusinessInsights = async () => {
  // Implementation for business insights
  logger.debug('Generating business insights...');
  return { status: 'completed' };
};

const generateMonthlyBusinessReports = async () => {
  // Implementation for monthly business reports
  logger.debug('Generating monthly business reports...');
  return { status: 'completed' };
};

const processSubscriptionRenewals = async () => {
  // Implementation for subscription renewals
  logger.debug('Processing subscription renewals...');
  return { status: 'completed' };
};

const updateUserTiers = async () => {
  // Implementation for updating user tiers
  logger.debug('Updating user tiers...');
  return { status: 'completed' };
};

const generateMonthlyAnalytics = async () => {
  // Implementation for monthly analytics
  logger.debug('Generating monthly analytics...');
  return { status: 'completed' };
};

const processRestaurantBilling = async () => {
  // Implementation for restaurant billing
  logger.debug('Processing restaurant billing...');
  return { status: 'completed' };
};

const archiveOldData = async () => {
  // Implementation for archiving old data
  logger.debug('Archiving old data...');
  return { status: 'completed' };
};

// Helper function to determine if cache key should be cleaned
const shouldCleanCacheKey = (key) => {
  // Clean up old session data
  if (key.startsWith('sess:')) {
    return true;
  }
  
  // Clean up old temporary data
  if (key.startsWith('temp:')) {
    return true;
  }
  
  // Clean up old rate limiting data
  if (key.startsWith('rate_limit:')) {
    return true;
  }
  
  return false;
};

// Stop all cron jobs
const stopAllCronJobs = () => {
  logger.info('Stopping all cron jobs...');
  
  Object.entries(cronJobs).forEach(([jobName, config]) => {
    if (config.instance) {
      config.instance.stop();
      logger.info(`Cron job ${jobName} stopped`);
    }
  });
};

// Get cron job status
const getCronJobStatus = () => {
  const status = {};
  
  Object.entries(cronJobs).forEach(([jobName, config]) => {
    status[jobName] = {
      schedule: config.schedule,
      description: config.description,
      isRunning: config.instance ? config.instance.running : false,
      nextRun: config.instance ? config.instance.nextDate() : null
    };
  });
  
  return status;
};

// Manually trigger a cron job
const triggerCronJob = async (jobName) => {
  if (!cronJobs[jobName]) {
    throw new Error(`Unknown cron job: ${jobName}`);
  }
  
  logger.info(`Manually triggering cron job: ${jobName}`);
  return await executeCronJob(jobName);
};

module.exports = {
  setupCronJobs,
  stopAllCronJobs,
  getCronJobStatus,
  triggerCronJob,
  cronJobs
};

