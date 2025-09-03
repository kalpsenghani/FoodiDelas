const twilio = require('twilio');
const { cache } = require('../config/redis');
const logger = require('../utils/logger');

// Initialize Twilio client (only if credentials are available)
let twilioClient = null;

try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    logger.info('Twilio client initialized successfully');
  } else {
    logger.warn('Twilio credentials not found, SMS service will be limited');
  }
} catch (error) {
  logger.warn('Failed to initialize Twilio client:', error.message);
}

// SMS templates
const smsTemplates = {
  // Welcome SMS
  welcome: {
    message: 'Welcome to FoodiDeals! 🎉 Start earning points and discovering amazing deals. Download our app to get started!',
    priority: 'normal'
  },
  
  // Phone verification
  phoneVerification: {
    message: 'Your FoodiDeals verification code is: {code}. Valid for 10 minutes.',
    priority: 'high'
  },
  
  // Offer alert
  offerAlert: {
    message: '🔥 New deal alert! {restaurantName} is offering {offerTitle}. Don\'t miss out!',
    priority: 'high'
  },
  
  // Points earned
  pointsEarned: {
    message: '🎯 You earned {points} points! Total balance: {totalPoints}. Keep earning to unlock exclusive rewards!',
    priority: 'normal'
  },
  
  // Achievement unlocked
  achievementUnlocked: {
    message: '🏆 Achievement unlocked: {achievementName}! You\'ve earned {bonusPoints} bonus points!',
    priority: 'normal'
  },
  
  // Offer expiring
  offerExpiring: {
    message: '⏰ Hurry! Your deal at {restaurantName} expires in {timeLeft}. Redeem now before it\'s gone!',
    priority: 'high'
  },
  
  // Check-in reminder
  checkInReminder: {
    message: '📍 Don\'t forget to check in at {restaurantName} to earn {points} points!',
    priority: 'normal'
  },
  
  // Payment confirmation
  paymentConfirmation: {
    message: '💳 Payment confirmed! You\'ve purchased {points} points for ${amount}. Enjoy your rewards!',
    priority: 'normal'
  },
  
  // Support update
  supportUpdate: {
    message: '📞 Your support ticket #{ticketId} has been updated. Check the app for details.',
    priority: 'normal'
  },
  
  // Security alert
  securityAlert: {
    message: '🚨 Security alert: New login detected from {device}. If this wasn\'t you, contact support immediately.',
    priority: 'high'
  },
  
  // Referral bonus
  referralBonus: {
    message: '🎁 Your friend {friendName} joined FoodiDeals! You both earned {bonusPoints} bonus points!',
    priority: 'normal'
  },
  
  // Subscription reminder
  subscriptionReminder: {
    message: '🔄 Your premium subscription renews in {days} days. Keep enjoying exclusive benefits!',
    priority: 'normal'
  },
  
  // Restaurant verification
  restaurantVerification: {
    message: '🏪 Your restaurant verification is complete! You can now start creating offers on FoodiDeals.',
    priority: 'normal'
  },
  
  // Emergency notification
  emergency: {
    message: '🚨 EMERGENCY: {message}',
    priority: 'high'
  }
};

// Send SMS function
const sendSMS = async (options) => {
  try {
    const {
      to,
      message,
      template,
      data = {},
      priority = 'normal',
      scheduledFor = null,
      from = process.env.TWILIO_PHONE_NUMBER
    } = options;

    // Validate required fields
    if (!to || (!message && !template)) {
      throw new Error('Missing required SMS fields: to, message or template');
    }

    // Check if SMS should be scheduled
    if (scheduledFor && new Date(scheduledFor) > new Date()) {
      // Add to SMS queue for later sending
      await queueSMS(options);
      return { success: true, message: 'SMS queued for later delivery' };
    }

    // Get message content
    let messageContent = message;
    if (template && smsTemplates[template]) {
      messageContent = smsTemplates[template].message;
      priority = smsTemplates[template].priority;
      
      // Replace template variables
      Object.keys(data).forEach(key => {
        messageContent = messageContent.replace(`{${key}}`, data[key]);
      });
    }

    // Validate phone number format
    if (!isValidPhoneNumber(to)) {
      throw new Error('Invalid phone number format');
    }

    // Check if SMS sending is enabled
    if (process.env.ENABLE_SMS_NOTIFICATIONS !== 'true') {
      logger.info('SMS sending disabled, message would have been sent:', {
        to,
        message: messageContent,
        template
      });
      return { success: true, message: 'SMS sending disabled' };
    }

    // Check if Twilio client is available
    if (!twilioClient) {
      logger.warn('Twilio client not available, SMS will be queued for later delivery');
      await queueSMS(options, 'pending');
      return { success: true, message: 'SMS queued for later delivery - Twilio not configured' };
    }

    // Send SMS via Twilio
    const twilioMessage = await twilioClient.messages.create({
      body: messageContent,
      from,
      to,
      statusCallback: `${process.env.API_URL}/api/webhooks/twilio/status`,
      ...(priority === 'high' && { priority: 'high' })
    });

    // Log successful SMS
    logger.info(`SMS sent successfully to ${to}`, {
      messageId: twilioMessage.sid,
      template,
      message: messageContent,
      priority
    });

    // Store SMS record in cache for tracking
    const smsKey = `sms_sent:${twilioMessage.sid}`;
    await cache.set(smsKey, {
      to,
      message: messageContent,
      template,
      sentAt: new Date().toISOString(),
      messageId: twilioMessage.sid,
      priority,
      status: twilioMessage.status
    }, 30 * 24 * 60 * 60); // 30 days TTL

    return {
      success: true,
      messageId: twilioMessage.sid,
      status: twilioMessage.status,
      message: 'SMS sent successfully'
    };

  } catch (error) {
    logger.error('Failed to send SMS:', error);
    
    // Store failed SMS for retry
    await queueSMS(options, 'failed');
    
    throw new Error(`Failed to send SMS: ${error.message}`);
  }
};

// Validate phone number format
const isValidPhoneNumber = (phoneNumber) => {
  // Basic phone number validation (E.164 format)
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  return phoneRegex.test(phoneNumber);
};

// Format phone number to E.164
const formatPhoneNumber = (phoneNumber, countryCode = '+1') => {
  // Remove all non-digit characters
  const digits = phoneNumber.replace(/\D/g, '');
  
  // If it starts with 1 and has 10 digits, add +1
  if (digits.length === 10 && digits.startsWith('1')) {
    return `+1${digits}`;
  }
  
  // If it has 10 digits, add country code
  if (digits.length === 10) {
    return `${countryCode}${digits}`;
  }
  
  // If it already has country code, return as is
  if (phoneNumber.startsWith('+')) {
    return phoneNumber;
  }
  
  // Default: add country code
  return `${countryCode}${digits}`;
};

// Queue SMS for later sending
const queueSMS = async (smsOptions, status = 'pending') => {
  try {
    const smsId = `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const smsData = {
      id: smsId,
      ...smsOptions,
      status,
      createdAt: new Date().toISOString(),
      attempts: 0,
      maxAttempts: 3
    };

    // Store in Redis queue
    const queueKey = 'sms_queue';
    await cache.hset(queueKey, smsId, JSON.stringify(smsData));

    logger.info(`SMS queued: ${smsId}`, { 
      template: smsOptions.template, 
      to: smsOptions.to 
    });

    return { success: true, smsId };
  } catch (error) {
    logger.error('Failed to queue SMS:', error);
    throw error;
  }
};

// Process SMS queue
const processSMSQueue = async () => {
  try {
    const queueKey = 'sms_queue';
    const pendingSMS = await cache.hgetall(queueKey);

    for (const [smsId, smsDataStr] of Object.entries(pendingSMS)) {
      try {
        const smsData = JSON.parse(smsDataStr);
        
        // Skip if max attempts reached
        if (smsData.attempts >= smsData.maxAttempts) {
          logger.warn(`SMS ${smsId} max attempts reached, marking as failed`);
          await cache.hset(queueKey, smsId, JSON.stringify({
            ...smsData,
            status: 'failed',
            failedAt: new Date().toISOString()
          }));
          continue;
        }

        // Skip if scheduled for later
        if (smsData.scheduledFor && new Date(smsData.scheduledFor) > new Date()) {
          continue;
        }

        // Try to send SMS
        const result = await sendSMS({
          to: smsData.to,
          message: smsData.message,
          template: smsData.template,
          data: smsData.data,
          priority: smsData.priority
        });

        if (result.success) {
          // Remove from queue on success
          await cache.hdel(queueKey, smsId);
          logger.info(`Queued SMS ${smsId} sent successfully`);
        }

      } catch (error) {
        logger.error(`Failed to process queued SMS ${smsId}:`, error);
        
        // Increment attempts
        const smsData = JSON.parse(smsDataStr);
        smsData.attempts += 1;
        smsData.lastAttempt = new Date().toISOString();
        
        await cache.hset(queueKey, smsId, JSON.stringify(smsData));
      }
    }
  } catch (error) {
    logger.error('Failed to process SMS queue:', error);
  }
};

// Send bulk SMS
const sendBulkSMS = async (smsList) => {
  try {
    const results = [];
    const batchSize = parseInt(process.env.SMS_BATCH_SIZE) || 50;
    
    // Process SMS in batches to avoid rate limiting
    for (let i = 0; i < smsList.length; i += batchSize) {
      const batch = smsList.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (smsOptions) => {
        try {
          return await sendSMS(smsOptions);
        } catch (error) {
          return {
            success: false,
            error: error.message,
            to: smsOptions.to
          };
        }
      });

      const batchResults = await Promise.allSettled(batchPromises);
      
      batchResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({
            success: false,
            error: result.reason.message,
            to: batch[index].to
          });
        }
      });

      // Add delay between batches to avoid rate limiting
      if (i + batchSize < smsList.length) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.length - successCount;

    logger.info(`Bulk SMS sending completed`, {
      total: smsList.length,
      success: successCount,
      failed: failureCount
    });

    return {
      success: true,
      results,
      summary: {
        total: smsList.length,
        success: successCount,
        failed: failureCount
      }
    };

  } catch (error) {
    logger.error('Failed to send bulk SMS:', error);
    throw error;
  }
};

// Send verification code SMS
const sendVerificationCode = async (phoneNumber, code, template = 'phoneVerification') => {
  try {
    const formattedPhone = formatPhoneNumber(phoneNumber);
    
    const result = await sendSMS({
      to: formattedPhone,
      template,
      data: { code },
      priority: 'high'
    });

    // Store verification code in cache with expiry
    const verificationKey = `verification_code:${formattedPhone}`;
    await cache.set(verificationKey, {
      code,
      phoneNumber: formattedPhone,
      createdAt: new Date().toISOString(),
      attempts: 0
    }, 600); // 10 minutes TTL

    return result;
  } catch (error) {
    logger.error('Failed to send verification code:', error);
    throw error;
  }
};

// Verify SMS code
const verifyCode = async (phoneNumber, code) => {
  try {
    const formattedPhone = formatPhoneNumber(phoneNumber);
    const verificationKey = `verification_code:${formattedPhone}`;
    
    const verificationData = await cache.get(verificationKey);
    
    if (!verificationData) {
      return { success: false, message: 'Verification code expired or not found' };
    }

    if (verificationData.attempts >= 3) {
      await cache.del(verificationKey);
      return { success: false, message: 'Too many verification attempts' };
    }

    if (verificationData.code === code) {
      // Mark phone as verified
      await cache.del(verificationKey);
      return { success: true, message: 'Code verified successfully' };
    } else {
      // Increment attempts
      verificationData.attempts += 1;
      await cache.set(verificationKey, verificationData, 600);
      
      return { 
        success: false, 
        message: 'Invalid verification code',
        attemptsLeft: 3 - verificationData.attempts
      };
    }
  } catch (error) {
    logger.error('Failed to verify code:', error);
    throw error;
  }
};

// Get SMS statistics
const getSMSStats = async () => {
  try {
    const queueKey = 'sms_queue';
    const pendingSMS = await cache.hgetall(queueKey);
    
    const stats = {
      pending: 0,
      failed: 0,
      total: Object.keys(pendingSMS).length
    };

    Object.values(pendingSMS).forEach(smsDataStr => {
      try {
        const smsData = JSON.parse(smsDataStr);
        if (smsData.status === 'failed') {
          stats.failed++;
        } else {
          stats.pending++;
        }
      } catch (error) {
        logger.error('Failed to parse SMS data for stats:', error);
      }
    });

    return stats;
  } catch (error) {
    logger.error('Failed to get SMS stats:', error);
    return { pending: 0, failed: 0, total: 0 };
  }
};

// Clean up old SMS records
const cleanupOldSMS = async () => {
  try {
    const queueKey = 'sms_queue';
    const pendingSMS = await cache.hgetall(queueKey);
    const cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days ago

    let cleanedCount = 0;

    for (const [smsId, smsDataStr] of Object.entries(pendingSMS)) {
      try {
        const smsData = JSON.parse(smsDataStr);
        const createdAt = new Date(smsData.createdAt);

        if (createdAt < cutoffDate) {
          await cache.hdel(queueKey, smsId);
          cleanedCount++;
        }
      } catch (error) {
        logger.error(`Failed to parse SMS data for cleanup: ${smsId}`, error);
      }
    }

    if (cleanedCount > 0) {
      logger.info(`Cleaned up ${cleanedCount} old SMS records`);
    }

    return { cleanedCount };
  } catch (error) {
    logger.error('Failed to cleanup old SMS:', error);
    return { cleanedCount: 0 };
  }
};

// Verify Twilio configuration
const verifyTwilioConfig = async () => {
  try {
    // Test Twilio credentials by making a simple API call
    const account = await twilioClient.api.accounts(process.env.TWILIO_ACCOUNT_SID).fetch();
    
    logger.info('Twilio configuration verified successfully', {
      accountSid: account.sid,
      accountName: account.friendlyName,
      status: account.status
    });
    
    return { 
      success: true, 
      message: 'Twilio configuration is valid',
      account: {
        sid: account.sid,
        name: account.friendlyName,
        status: account.status
      }
    };
  } catch (error) {
    logger.error('Twilio configuration verification failed:', error);
    return { success: false, error: error.message };
  }
};

// Handle Twilio webhook status updates
const handleTwilioWebhook = async (webhookData) => {
  try {
    const { MessageSid, MessageStatus, ErrorCode, ErrorMessage } = webhookData;
    
    // Update SMS status in cache
    const smsKey = `sms_sent:${MessageSid}`;
    const smsData = await cache.get(smsKey);
    
    if (smsData) {
      smsData.status = MessageStatus;
      smsData.updatedAt = new Date().toISOString();
      
      if (ErrorCode) {
        smsData.error = {
          code: ErrorCode,
          message: ErrorMessage
        };
      }
      
      await cache.set(smsKey, smsData, 30 * 24 * 60 * 60);
      
      logger.info(`SMS status updated: ${MessageSid} - ${MessageStatus}`);
    }
    
    return { success: true };
  } catch (error) {
    logger.error('Failed to handle Twilio webhook:', error);
    throw error;
  }
};

module.exports = {
  sendSMS,
  sendBulkSMS,
  sendVerificationCode,
  verifyCode,
  queueSMS,
  processSMSQueue,
  getSMSStats,
  cleanupOldSMS,
  verifyTwilioConfig,
  handleTwilioWebhook,
  smsTemplates,
  formatPhoneNumber,
  isValidPhoneNumber
};
