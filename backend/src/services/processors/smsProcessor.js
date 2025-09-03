const { sendSMS } = require('../smsService');
const logger = require('../../utils/logger');

// Process SMS jobs from the queue
const processSMSJob = async (job) => {
  try {
    const { to, message, template, data, priority, scheduledFor } = job.data;
    
    logger.info(`Processing SMS job ${job.id}`, {
      to,
      template,
      priority,
      scheduledFor
    });
    
    // Check if SMS is scheduled for future delivery
    if (scheduledFor && new Date(scheduledFor) > new Date()) {
      logger.info(`SMS job ${job.id} scheduled for future delivery: ${scheduledFor}`);
      return { status: 'scheduled', scheduledFor };
    }
    
    // Send the SMS
    const result = await sendSMS({
      to,
      message,
      template,
      data,
      priority
    });
    
    logger.info(`SMS job ${job.id} completed successfully`, {
      messageId: result.messageId,
      to,
      status: result.status
    });
    
    return {
      status: 'completed',
      messageId: result.messageId,
      result
    };
    
  } catch (error) {
    logger.error(`SMS job ${job.id} failed:`, error);
    
    // Determine if we should retry based on error type
    const shouldRetry = isRetryableError(error);
    
    if (shouldRetry && job.attemptsMade < job.opts.attempts) {
      logger.info(`SMS job ${job.id} will be retried (attempt ${job.attemptsMade + 1}/${job.opts.attempts})`);
      throw error; // This will trigger a retry
    } else {
      logger.error(`SMS job ${job.id} failed permanently after ${job.attemptsMade} attempts`);
      return {
        status: 'failed',
        error: error.message,
        attempts: job.attemptsMade
      };
    }
  }
};

// Process bulk SMS jobs
const processBulkSMSJob = async (job) => {
  try {
    const { messages, batchSize = 5 } = job.data;
    
    logger.info(`Processing bulk SMS job ${job.id}`, {
      totalMessages: messages.length,
      batchSize
    });
    
    const results = {
      total: messages.length,
      successful: 0,
      failed: 0,
      errors: []
    };
    
    // Process SMS messages in batches to avoid overwhelming the SMS service
    for (let i = 0; i < messages.length; i += batchSize) {
      const batch = messages.slice(i, i + batchSize);
      
      // Update job progress
      const progress = Math.round((i / messages.length) * 100);
      await job.progress(progress);
      
      // Process batch concurrently
      const batchPromises = batch.map(async (smsData, batchIndex) => {
        try {
          const result = await sendSMS(smsData);
          results.successful++;
          return { success: true, index: i + batchIndex, result };
        } catch (error) {
          results.failed++;
          results.errors.push({
            index: i + batchIndex,
            error: error.message,
            smsData
          });
          return { success: false, index: i + batchIndex, error: error.message };
        }
      });
      
      await Promise.all(batchPromises);
      
      // Add delay between batches to avoid rate limiting
      if (i + batchSize < messages.length) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    
    // Update final progress
    await job.progress(100);
    
    logger.info(`Bulk SMS job ${job.id} completed`, results);
    
    return {
      status: 'completed',
      results
    };
    
  } catch (error) {
    logger.error(`Bulk SMS job ${job.id} failed:`, error);
    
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

// Process scheduled SMS jobs
const processScheduledSMSJob = async (job) => {
  try {
    const { smsData, scheduledFor } = job.data;
    
    logger.info(`Processing scheduled SMS job ${job.id}`, {
      scheduledFor,
      to: smsData.to
    });
    
    // Check if it's time to send the SMS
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
    
    // Send the SMS
    const result = await sendSMS(smsData);
    
    logger.info(`Scheduled SMS job ${job.id} sent successfully`, {
      messageId: result.messageId,
      to: smsData.to
    });
    
    return {
      status: 'completed',
      messageId: result.messageId,
      result
    };
    
  } catch (error) {
    logger.error(`Scheduled SMS job ${job.id} failed:`, error);
    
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

// Process verification code SMS jobs
const processVerificationCodeJob = async (job) => {
  try {
    const { to, code, purpose, expiryMinutes = 10 } = job.data;
    
    logger.info(`Processing verification code SMS job ${job.id}`, {
      to,
      purpose,
      expiryMinutes
    });
    
    // Generate verification message
    const message = `Your verification code is: ${code}. Valid for ${expiryMinutes} minutes.`;
    
    // Send the SMS
    const result = await sendSMS({
      to,
      message,
      priority: 'high'
    });
    
    logger.info(`Verification code SMS job ${job.id} completed successfully`, {
      messageId: result.messageId,
      to,
      purpose
    });
    
    return {
      status: 'completed',
      messageId: result.messageId,
      code,
      expiryMinutes,
      result
    };
    
  } catch (error) {
    logger.error(`Verification code SMS job ${job.id} failed:`, error);
    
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

// Process emergency SMS jobs
const processEmergencySMSJob = async (job) => {
  try {
    const { to, message, emergencyType, location } = job.data;
    
    logger.info(`Processing emergency SMS job ${job.id}`, {
      to,
      emergencyType,
      location
    });
    
    // Send emergency SMS with high priority
    const result = await sendSMS({
      to,
      message,
      priority: 'high'
    });
    
    logger.info(`Emergency SMS job ${job.id} completed successfully`, {
      messageId: result.messageId,
      to,
      emergencyType
    });
    
    return {
      status: 'completed',
      messageId: result.messageId,
      emergencyType,
      result
    };
    
  } catch (error) {
    logger.error(`Emergency SMS job ${job.id} failed:`, error);
    
    // Emergency SMS should always be retried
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

// Process SMS cleanup jobs
const processSMSCleanupJob = async (job) => {
  try {
    const { daysOld = 30 } = job.data;
    
    logger.info(`Processing SMS cleanup job ${job.id}`, {
      daysOld
    });
    
    // This would typically involve cleaning up old SMS records
    // For now, we'll just return a success status
    const cleanupResult = {
      cleanedRecords: 0,
      daysOld
    };
    
    logger.info(`SMS cleanup job ${job.id} completed successfully`, cleanupResult);
    
    return {
      status: 'completed',
      cleanupResult
    };
    
  } catch (error) {
    logger.error(`SMS cleanup job ${job.id} failed:`, error);
    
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

// Process SMS delivery status update jobs
const processSMSDeliveryStatusJob = async (job) => {
  try {
    const { messageId, status, timestamp, errorCode } = job.data;
    
    logger.info(`Processing SMS delivery status job ${job.id}`, {
      messageId,
      status,
      errorCode
    });
    
    // This would typically involve updating SMS delivery status in database
    // For now, we'll just return a success status
    const updateResult = {
      messageId,
      status,
      timestamp,
      errorCode,
      updated: true
    };
    
    logger.info(`SMS delivery status job ${job.id} completed successfully`, updateResult);
    
    return {
      status: 'completed',
      updateResult
    };
    
  } catch (error) {
    logger.error(`SMS delivery status job ${job.id} failed:`, error);
    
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

// Helper function to determine if an error is retryable
const isRetryableError = (error) => {
  const retryableErrors = [
    'ECONNRESET',
    'ETIMEDOUT',
    'ECONNREFUSED',
    'ENOTFOUND',
    'RATE_LIMIT_EXCEEDED',
    'SERVICE_UNAVAILABLE',
    'INTERNAL_SERVER_ERROR',
    'TWILIO_ERROR',
    'INVALID_PHONE_NUMBER'
  ];
  
  // Check error message for retryable patterns
  const errorMessage = error.message || '';
  return retryableErrors.some(retryableError => 
    errorMessage.includes(retryableError) || 
    error.code === retryableError
  );
};

// Export processors
module.exports = {
  processSMSJob,
  processBulkSMSJob,
  processScheduledSMSJob,
  processVerificationCodeJob,
  processEmergencySMSJob,
  processSMSCleanupJob,
  processSMSDeliveryStatusJob
};

