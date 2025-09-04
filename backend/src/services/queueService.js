const Queue = require('bull');
const { redisClient } = require('../config/redis');
const logger = require('../utils/logger');

// Queue configurations
const queueConfigs = {
  email: {
    name: 'email',
    concurrency: 5,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000
    }
  },
  sms: {
    name: 'sms',
    concurrency: 3,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 3000
    }
  },
  notifications: {
    name: 'notifications',
    concurrency: 10,
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 1000
    }
  },
  analytics: {
    name: 'analytics',
    concurrency: 2,
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 5000
    }
  },
  cleanup: {
    name: 'cleanup',
    concurrency: 1,
    attempts: 1,
    backoff: {
      type: 'exponential',
      delay: 10000
    }
  },
  payments: {
    name: 'payments',
    concurrency: 3,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000
    }
  }
};

// Initialize queues
const queues = {};

// Setup Bull queues
const setupBullQueues = async () => {
  try {
    // Create Redis connection for Bull
    const redisConfig = {
      redis: {
        host: process.env.REDIS_QUEUE_HOST || 'localhost',
        port: parseInt(process.env.REDIS_QUEUE_PORT) || 6379,
        password: process.env.REDIS_QUEUE_PASSWORD || undefined,
        db: parseInt(process.env.REDIS_QUEUE_DB) || 1
      }
    };

    // Initialize each queue
    for (const [key, config] of Object.entries(queueConfigs)) {
      queues[key] = new Queue(config.name, redisConfig);
      
      // Set up queue event handlers
      setupQueueEventHandlers(queues[key], config.name);
      
      // Set up job processors
      setupJobProcessors(queues[key], config.name);
      
      logger.info(`✅ Queue ${config.name} initialized successfully`);
    }

    // Set up global queue event handlers
    setupGlobalQueueHandlers();
    
    logger.info('✅ All Bull queues setup completed');
    
  } catch (error) {
    logger.error('❌ Failed to setup Bull queues:', error);
    throw error;
  }
};

// Setup queue event handlers
const setupQueueEventHandlers = (queue, queueName) => {
  // Job completed
  queue.on('completed', (job, result) => {
    logger.info(`Job ${job.id} completed in queue ${queueName}`, {
      jobId: job.id,
      queue: queueName,
      result,
      duration: Date.now() - job.timestamp
    });
  });

  // Job failed
  queue.on('failed', (job, err) => {
    logger.error(`Job ${job.id} failed in queue ${queueName}`, {
      jobId: job.id,
      queue: queueName,
      error: err.message,
      attempts: job.attemptsMade,
      data: job.data
    });
  });

  // Job stalled
  queue.on('stalled', (job) => {
    logger.warn(`Job ${job.id} stalled in queue ${queueName}`, {
      jobId: job.id,
      queue: queueName,
      data: job.data
    });
  });

  // Job waiting
  queue.on('waiting', (job) => {
    logger.debug(`Job ${job.id} waiting in queue ${queueName}`, {
      jobId: job.id,
      queue: queueName
    });
  });

  // Job active
  queue.on('active', (job) => {
    logger.debug(`Job ${job.id} started processing in queue ${queueName}`, {
      jobId: job.id,
      queue: queueName
    });
  });

  // Job progress
  queue.on('progress', (job, progress) => {
    logger.debug(`Job ${job.id} progress in queue ${queueName}: ${progress}%`, {
      jobId: job.id,
      queue: queueName,
      progress
    });
  });
};

// Setup global queue handlers
const setupGlobalQueueHandlers = () => {
  // Global error handler
  process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, closing queues gracefully...');
    await closeAllQueues();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    logger.info('SIGINT received, closing queues gracefully...');
    await closeAllQueues();
    process.exit(0);
  });
};

// Setup job processors
const setupJobProcessors = (queue, queueName) => {
  // Import and setup job processors based on queue name
  switch (queueName) {
    case 'email':
      const { 
        processEmailJob, 
        processBulkEmailJob, 
        processScheduledEmailJob,
        processEmailTemplateJob,
        processEmailCleanupJob
      } = require('./processors/emailProcessor');
      
      queue.process('email', processEmailJob);
      queue.process('bulk_email', processBulkEmailJob);
      queue.process('scheduled_email', processScheduledEmailJob);
      queue.process('email_template', processEmailTemplateJob);
      queue.process('email_cleanup', processEmailCleanupJob);
      break;
      
    case 'sms':
      const { 
        processSMSJob, 
        processBulkSMSJob, 
        processScheduledSMSJob,
        processVerificationCodeJob,
        processEmergencySMSJob,
        processSMSCleanupJob,
        processSMSDeliveryStatusJob
      } = require('./processors/smsProcessor');
      
      queue.process('sms', processSMSJob);
      queue.process('bulk_sms', processBulkSMSJob);
      queue.process('scheduled_sms', processScheduledSMSJob);
      queue.process('verification_code', processVerificationCodeJob);
      queue.process('emergency_sms', processEmergencySMSJob);
      queue.process('sms_cleanup', processSMSCleanupJob);
      queue.process('sms_delivery_status', processSMSDeliveryStatusJob);
      break;
      
    case 'notifications':
      const { 
        processPushNotificationJob, 
        processBulkNotificationJob, 
        processScheduledNotificationJob,
        processOfferAlertJob,
        processAchievementNotificationJob,
        processNotificationCleanupJob
      } = require('./processors/notificationProcessor');
      
      queue.process('push_notification', processPushNotificationJob);
      queue.process('bulk_notification', processBulkNotificationJob);
      queue.process('scheduled_notification', processScheduledNotificationJob);
      queue.process('offer_alert', processOfferAlertJob);
      queue.process('achievement_notification', processAchievementNotificationJob);
      queue.process('notification_cleanup', processNotificationCleanupJob);
      break;
      
    case 'analytics':
      const { 
        processUserAnalyticsJob, 
        processRestaurantAnalyticsJob, 
        processSystemAnalyticsJob,
        processReportGenerationJob,
        processDataExportJob
      } = require('./processors/analyticsProcessor');
      
      queue.process('user_analytics', processUserAnalyticsJob);
      queue.process('restaurant_analytics', processRestaurantAnalyticsJob);
      queue.process('system_analytics', processSystemAnalyticsJob);
      queue.process('report_generation', processReportGenerationJob);
      queue.process('data_export', processDataExportJob);
      break;
      
    case 'cleanup':
      const { 
        processDatabaseCleanupJob, 
        processCacheCleanupJob, 
        processFileCleanupJob,
        processScheduledCleanupJob
      } = require('./processors/cleanupProcessor');
      
      queue.process('database_cleanup', processDatabaseCleanupJob);
      queue.process('cache_cleanup', processCacheCleanupJob);
      queue.process('file_cleanup', processFileCleanupJob);
      queue.process('scheduled_cleanup', processScheduledCleanupJob);
      break;
      
    case 'payments':
      const { 
        processPaymentJob, 
        processSubscriptionRenewalJob, 
        processRefundJob,
        processPaymentWebhookJob,
        processPaymentReconciliationJob
      } = require('./processors/paymentProcessor');
      
      queue.process('payment', processPaymentJob);
      queue.process('subscription_renewal', processSubscriptionRenewalJob);
      queue.process('refund', processRefundJob);
      queue.process('payment_webhook', processPaymentWebhookJob);
      queue.process('payment_reconciliation', processPaymentReconciliationJob);
      break;
      
    default:
      logger.warn(`No processors configured for queue: ${queueName}`);
  }
  
  logger.info(`Job processors setup completed for ${queueName} queue`);
};

// Add job to queue
const addJob = async (queueName, jobData, options = {}) => {
  try {
    if (!queues[queueName]) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const defaultOptions = {
      attempts: queueConfigs[queueName]?.attempts || 3,
      backoff: queueConfigs[queueName]?.backoff || {
        type: 'exponential',
        delay: 2000
      },
      removeOnComplete: 100,
      removeOnFail: 50
    };

    const jobOptions = { ...defaultOptions, ...options };
    
    const job = await queues[queueName].add(jobData, jobOptions);
    
    logger.info(`Job added to ${queueName} queue`, {
      jobId: job.id,
      queue: queueName,
      data: jobData,
      options: jobOptions
    });

    return {
      success: true,
      jobId: job.id,
      queue: queueName
    };

  } catch (error) {
    logger.error(`Failed to add job to ${queueName} queue:`, error);
    throw error;
  }
};

// Add delayed job
const addDelayedJob = async (queueName, jobData, delay, options = {}) => {
  try {
    if (!queues[queueName]) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const jobOptions = {
      delay: delay,
      attempts: queueConfigs[queueName]?.attempts || 3,
      backoff: queueConfigs[queueName]?.backoff || {
        type: 'exponential',
        delay: 2000
      },
      removeOnComplete: 100,
      removeOnFail: 50,
      ...options
    };

    const job = await queues[queueName].add(jobData, jobOptions);
    
    logger.info(`Delayed job added to ${queueName} queue`, {
      jobId: job.id,
      queue: queueName,
      delay,
      data: jobData
    });

    return {
      success: true,
      jobId: job.id,
      queue: queueName,
      scheduledFor: new Date(Date.now() + delay)
    };

  } catch (error) {
    logger.error(`Failed to add delayed job to ${queueName} queue:`, error);
    throw error;
  }
};

// Add recurring job
const addRecurringJob = async (queueName, jobData, cronPattern, options = {}) => {
  try {
    if (!queues[queueName]) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const jobOptions = {
      repeat: { cron: cronPattern },
      attempts: queueConfigs[queueName]?.attempts || 3,
      backoff: queueConfigs[queueName]?.backoff || {
        type: 'exponential',
        delay: 2000
      },
      removeOnComplete: 100,
      removeOnFail: 50,
      ...options
    };

    const job = await queues[queueName].add(jobData, jobOptions);
    
    logger.info(`Recurring job added to ${queueName} queue`, {
      jobId: job.id,
      queue: queueName,
      cronPattern,
      data: jobData
    });

    return {
      success: true,
      jobId: job.id,
      queue: queueName,
      cronPattern
    };

  } catch (error) {
    logger.error(`Failed to add recurring job to ${queueName} queue:`, error);
    throw error;
  }
};

// Get queue statistics
const getQueueStats = async (queueName) => {
  try {
    if (!queues[queueName]) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const queue = queues[queueName];
    
    const [
      waiting,
      active,
      completed,
      failed,
      delayed,
      paused
    ] = await Promise.all([
      queue.getWaiting(),
      queue.getActive(),
      queue.getCompleted(),
      queue.getFailed(),
      queue.getDelayed(),
      queue.getPaused()
    ]);

    return {
      queue: queueName,
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      delayed: delayed.length,
      paused: paused.length,
      total: waiting.length + active.length + completed.length + failed.length + delayed.length
    };

  } catch (error) {
    logger.error(`Failed to get stats for queue ${queueName}:`, error);
    throw error;
  }
};

// Get all queue statistics
const getAllQueueStats = async () => {
  try {
    const stats = {};
    
    for (const queueName of Object.keys(queues)) {
      stats[queueName] = await getQueueStats(queueName);
    }

    return stats;

  } catch (error) {
    logger.error('Failed to get all queue stats:', error);
    throw error;
  }
};

// Pause queue
const pauseQueue = async (queueName) => {
  try {
    if (!queues[queueName]) {
      throw new Error(`Queue ${queueName} not found`);
    }

    await queues[queueName].pause();
    logger.info(`Queue ${queueName} paused successfully`);
    
    return { success: true, message: `Queue ${queueName} paused` };

  } catch (error) {
    logger.error(`Failed to pause queue ${queueName}:`, error);
    throw error;
  }
};

// Resume queue
const resumeQueue = async (queueName) => {
  try {
    if (!queues[queueName]) {
      throw new Error(`Queue ${queueName} not found`);
    }

    await queues[queueName].resume();
    logger.info(`Queue ${queueName} resumed successfully`);
    
    return { success: true, message: `Queue ${queueName} resumed` };

  } catch (error) {
    logger.error(`Failed to resume queue ${queueName}:`, error);
    throw error;
  }
};

// Clean queue
const cleanQueue = async (queueName, grace = 1000 * 60 * 60 * 24) => {
  try {
    if (!queues[queueName]) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const cleaned = await queues[queueName].clean(grace, 'completed');
    const failedCleaned = await queues[queueName].clean(grace, 'failed');
    
    logger.info(`Queue ${queueName} cleaned successfully`, {
      completedCleaned: cleaned.length,
      failedCleaned: failedCleaned.length
    });

    return {
      success: true,
      completedCleaned: cleaned.length,
      failedCleaned: failedCleaned.length
    };

  } catch (error) {
    logger.error(`Failed to clean queue ${queueName}:`, error);
    throw error;
  }
};

// Remove job
const removeJob = async (queueName, jobId) => {
  try {
    if (!queues[queueName]) {
      throw new Error(`Queue ${queueName} not found`);
    }

    const job = await queues[queueName].getJob(jobId);
    
    if (!job) {
      throw new Error(`Job ${jobId} not found in queue ${queueName}`);
    }

    await job.remove();
    logger.info(`Job ${jobId} removed from queue ${queueName}`);
    
    return { success: true, message: `Job ${jobId} removed` };

  } catch (error) {
    logger.error(`Failed to remove job ${jobId} from queue ${queueName}:`, error);
    throw error;
  }
};

// Close all queues
const closeAllQueues = async () => {
  try {
    const closePromises = Object.values(queues).map(queue => queue.close());
    await Promise.all(closePromises);
    
    logger.info('All queues closed successfully');
    
  } catch (error) {
    logger.error('Failed to close queues:', error);
  }
};

// Get queue instance
const getQueue = (queueName) => {
  if (!queues[queueName]) {
    throw new Error(`Queue ${queueName} not found`);
  }
  return queues[queueName];
};

// Check if queue exists
const queueExists = (queueName) => {
  return !!queues[queueName];
};

module.exports = {
  setupBullQueues,
  addJob,
  addDelayedJob,
  addRecurringJob,
  getQueueStats,
  getAllQueueStats,
  pauseQueue,
  resumeQueue,
  cleanQueue,
  removeJob,
  closeAllQueues,
  getQueue,
  queueExists,
  queues
};
