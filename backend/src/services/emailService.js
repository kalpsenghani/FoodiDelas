const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs').promises;
const handlebars = require('handlebars');
const { cache } = require('../config/redis');
const logger = require('../utils/logger');

// Email templates directory
const TEMPLATES_DIR = path.join(__dirname, '../templates/emails');

// Create transporter
const createTransporter = () => {
  // Check if required environment variables are set
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('SMTP_USER and SMTP_PASS environment variables are required for email service');
  }

  if (process.env.NODE_ENV === 'production') {
    // Production: SendGrid SMTP
    return nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.sendgrid.net',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER || 'apikey',
        pass: process.env.SMTP_PASS || process.env.SENDGRID_API_KEY
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  } else {
    // Development: Gmail or other SMTP
    return nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
};

// Load email template
const loadTemplate = async (templateName) => {
  try {
    const templatePath = path.join(TEMPLATES_DIR, `${templateName}.hbs`);
    const templateContent = await fs.readFile(templatePath, 'utf-8');
    return handlebars.compile(templateContent);
  } catch (error) {
    logger.error(`Failed to load email template ${templateName}:`, error);
    throw new Error(`Email template ${templateName} not found`);
  }
};

// Email templates
const emailTemplates = {
  // Welcome email for new users
  welcome: {
    subject: 'Welcome to FoodiDeals! 🎉',
    template: 'welcome'
  },
  
  // Email verification
  emailVerification: {
    subject: 'Verify Your Email - FoodiDeals',
    template: 'emailVerification'
  },
  
  // Email verified confirmation
  emailVerified: {
    subject: 'Email Verified Successfully - FoodiDeals',
    template: 'emailVerified'
  },
  
  // Password reset request
  passwordReset: {
    subject: 'Password Reset Request - FoodiDeals',
    template: 'passwordReset'
  },
  
  // Password changed confirmation
  passwordChanged: {
    subject: 'Password Changed Successfully - FoodiDeals',
    template: 'passwordChanged'
  },
  
  // Google OAuth welcome
  googleWelcome: {
    subject: 'Welcome to FoodiDeals - Google Sign In',
    template: 'googleWelcome'
  },
  
  // Offer alert
  offerAlert: {
    subject: '🔥 New Deal Alert - FoodiDeals',
    template: 'offerAlert'
  },
  
  // Points earned
  pointsEarned: {
    subject: '🎯 Points Earned! - FoodiDeals',
    template: 'pointsEarned'
  },
  
  // Achievement unlocked
  achievementUnlocked: {
    subject: '🏆 Achievement Unlocked! - FoodiDeals',
    template: 'achievementUnlocked'
  },
  
  // Offer expiring soon
  offerExpiring: {
    subject: '⏰ Don\'t Miss Out! Offer Expiring Soon - FoodiDeals',
    template: 'offerExpiring'
  },
  
  // Weekly summary
  weeklySummary: {
    subject: '📊 Your Weekly FoodiDeals Summary',
    template: 'weeklySummary'
  },
  
  // Monthly summary
  monthlySummary: {
    subject: '📈 Your Monthly FoodiDeals Summary',
    template: 'monthlySummary'
  },
  
  // Restaurant verification
  restaurantVerification: {
    subject: 'Restaurant Verification - FoodiDeals',
    template: 'restaurantVerification'
  },
  
  // Restaurant approved
  restaurantApproved: {
    subject: '🎉 Your Restaurant is Approved! - FoodiDeals',
    template: 'restaurantApproved'
  },
  
  // Restaurant rejected
  restaurantRejected: {
    subject: 'Restaurant Application Update - FoodiDeals',
    template: 'restaurantRejected'
  },
  
  // Support ticket response
  supportResponse: {
    subject: 'Support Ticket Update - FoodiDeals',
    template: 'supportResponse'
  },
  
  // Subscription renewal reminder
  subscriptionRenewal: {
    subject: '🔄 Subscription Renewal Reminder - FoodiDeals',
    template: 'subscriptionRenewal'
  },
  
  // Payment confirmation
  paymentConfirmation: {
    subject: '💳 Payment Confirmation - FoodiDeals',
    template: 'paymentConfirmation'
  },
  
  // Referral bonus
  referralBonus: {
    subject: '🎁 Referral Bonus Earned! - FoodiDeals',
    template: 'referralBonus'
  }
};

// Send email function
const sendEmail = async (options) => {
  try {
    const {
      to,
      subject,
      template,
      data = {},
      attachments = [],
      priority = 'normal',
      scheduledFor = null
    } = options;

    // Validate required fields
    if (!to || !subject || !template) {
      throw new Error('Missing required email fields: to, subject, template');
    }

    // Check if email should be scheduled
    if (scheduledFor && new Date(scheduledFor) > new Date()) {
      // Add to email queue for later sending
      await queueEmail(options);
      return { success: true, message: 'Email queued for later delivery' };
    }

    // Load template
    const templateFunction = await loadTemplate(template);
    
    // Compile HTML content
    const htmlContent = templateFunction({
      ...data,
      currentYear: new Date().getFullYear(),
      appName: 'FoodiDeals',
      supportEmail: 'support@foodideals.com',
      unsubscribeLink: `${process.env.FRONTEND_URL}/unsubscribe?email=${encodeURIComponent(to)}`
    });

    // Create transporter
    let transporter;
    try {
      transporter = createTransporter();
    } catch (error) {
      logger.warn('Email service not configured, email will be queued for later delivery:', error.message);
      // Queue email for later when email service is available
      await queueEmail(options, 'pending');
      return { success: true, message: 'Email queued for later delivery - email service not configured' };
    }

    // Email options
    const mailOptions = {
      from: `"${process.env.FROM_NAME || 'FoodiDeals'}" <${process.env.FROM_EMAIL || 'noreply@foodideals.com'}>`,
      to,
      subject,
      html: htmlContent,
      attachments,
      priority: priority === 'high' ? 'high' : 'normal',
      headers: {
        'X-Priority': priority === 'high' ? '1' : '3',
        'X-MSMail-Priority': priority === 'high' ? 'High' : 'Normal',
        'Importance': priority === 'high' ? 'high' : 'normal'
      }
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    // Log successful email
    logger.info(`Email sent successfully to ${to}`, {
      messageId: info.messageId,
      template,
      subject
    });

    // Store email record in cache for tracking
    const emailKey = `email_sent:${info.messageId}`;
    await cache.set(emailKey, {
      to,
      subject,
      template,
      sentAt: new Date().toISOString(),
      messageId: info.messageId
    }, 30 * 24 * 60 * 60); // 30 days TTL

    return {
      success: true,
      messageId: info.messageId,
      message: 'Email sent successfully'
    };

  } catch (error) {
    logger.error('Failed to send email:', error);
    
    // Store failed email for retry
    await queueEmail(options, 'failed');
    
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

// Queue email for later sending
const queueEmail = async (emailOptions, status = 'pending') => {
  try {
    const emailId = `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const emailData = {
      id: emailId,
      ...emailOptions,
      status,
      createdAt: new Date().toISOString(),
      attempts: 0,
      maxAttempts: 3
    };

    // Store in Redis queue
    const queueKey = 'email_queue';
    await cache.hset(queueKey, emailId, JSON.stringify(emailData));

    logger.info(`Email queued: ${emailId}`, { template: emailOptions.template, to: emailOptions.to });

    return { success: true, emailId };
  } catch (error) {
    logger.error('Failed to queue email:', error);
    throw error;
  }
};

// Process email queue
const processEmailQueue = async () => {
  try {
    const queueKey = 'email_queue';
    const pendingEmails = await cache.hgetall(queueKey);

    for (const [emailId, emailDataStr] of Object.entries(pendingEmails)) {
      try {
        const emailData = JSON.parse(emailDataStr);
        
        // Skip if max attempts reached
        if (emailData.attempts >= emailData.maxAttempts) {
          logger.warn(`Email ${emailId} max attempts reached, marking as failed`);
          await cache.hset(queueKey, emailId, JSON.stringify({
            ...emailData,
            status: 'failed',
            failedAt: new Date().toISOString()
          }));
          continue;
        }

        // Skip if scheduled for later
        if (emailData.scheduledFor && new Date(emailData.scheduledFor) > new Date()) {
          continue;
        }

        // Try to send email
        const result = await sendEmail({
          to: emailData.to,
          subject: emailData.subject,
          template: emailData.template,
          data: emailData.data,
          attachments: emailData.attachments,
          priority: emailData.priority
        });

        if (result.success) {
          // Remove from queue on success
          await cache.hdel(queueKey, emailId);
          logger.info(`Queued email ${emailId} sent successfully`);
        }

      } catch (error) {
        logger.error(`Failed to process queued email ${emailId}:`, error);
        
        // Increment attempts
        const emailData = JSON.parse(emailDataStr);
        emailData.attempts += 1;
        emailData.lastAttempt = new Date().toISOString();
        
        await cache.hset(queueKey, emailId, JSON.stringify(emailData));
      }
    }
  } catch (error) {
    logger.error('Failed to process email queue:', error);
  }
};

// Send bulk emails
const sendBulkEmails = async (emails) => {
  try {
    const results = [];
    const batchSize = parseInt(process.env.EMAIL_BATCH_SIZE) || 100;
    
    // Process emails in batches
    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (emailOptions) => {
        try {
          return await sendEmail(emailOptions);
        } catch (error) {
          return {
            success: false,
            error: error.message,
            to: emailOptions.to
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
      if (i + batchSize < emails.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.length - successCount;

    logger.info(`Bulk email sending completed`, {
      total: emails.length,
      success: successCount,
      failed: failureCount
    });

    return {
      success: true,
      results,
      summary: {
        total: emails.length,
        success: successCount,
        failed: failureCount
      }
    };

  } catch (error) {
    logger.error('Failed to send bulk emails:', error);
    throw error;
  }
};

// Send transactional email with retry logic
const sendTransactionalEmail = async (options, retryCount = 0) => {
  try {
    return await sendEmail(options);
  } catch (error) {
    if (retryCount < 3) {
      logger.warn(`Retrying email send (attempt ${retryCount + 1})`, {
        to: options.to,
        template: options.template
      });
      
      // Wait before retry (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
      
      return await sendTransactionalEmail(options, retryCount + 1);
    } else {
      logger.error(`Email send failed after ${retryCount} retries`, {
        to: options.to,
        template: options.template,
        error: error.message
      });
      
      // Queue for manual review
      await queueEmail(options, 'failed');
      throw error;
    }
  }
};

// Get email statistics
const getEmailStats = async () => {
  try {
    const queueKey = 'email_queue';
    const pendingEmails = await cache.hgetall(queueKey);
    
    const stats = {
      pending: 0,
      failed: 0,
      total: Object.keys(pendingEmails).length
    };

    Object.values(pendingEmails).forEach(emailDataStr => {
      try {
        const emailData = JSON.parse(emailDataStr);
        if (emailData.status === 'failed') {
          stats.failed++;
        } else {
          stats.pending++;
        }
      } catch (error) {
        logger.error('Failed to parse email data for stats:', error);
      }
    });

    return stats;
  } catch (error) {
    logger.error('Failed to get email stats:', error);
    return { pending: 0, failed: 0, total: 0 };
  }
};

// Clean up old email records
const cleanupOldEmails = async () => {
  try {
    const queueKey = 'email_queue';
    const pendingEmails = await cache.hgetall(queueKey);
    const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

    let cleanedCount = 0;

    for (const [emailId, emailDataStr] of Object.entries(pendingEmails)) {
      try {
        const emailData = JSON.parse(emailDataStr);
        const createdAt = new Date(emailData.createdAt);

        if (createdAt < cutoffDate) {
          await cache.hdel(queueKey, emailId);
          cleanedCount++;
        }
      } catch (error) {
        logger.error(`Failed to parse email data for cleanup: ${emailId}`, error);
      }
    }

    if (cleanedCount > 0) {
      logger.info(`Cleaned up ${cleanedCount} old email records`);
    }

    return { cleanedCount };
  } catch (error) {
    logger.error('Failed to cleanup old emails:', error);
    return { cleanedCount: 0 };
  }
};

// Verify email configuration
const verifyEmailConfig = async () => {
  try {
    // Only verify if environment variables are set
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return { success: false, error: 'Email configuration not available - missing SMTP credentials' };
    }
    
    const transporter = createTransporter();
    await transporter.verify();
    
    logger.info('Email configuration verified successfully');
    return { success: true, message: 'Email configuration is valid' };
  } catch (error) {
    logger.error('Email configuration verification failed:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  sendTransactionalEmail,
  queueEmail,
  processEmailQueue,
  getEmailStats,
  cleanupOldEmails,
  verifyEmailConfig,
  emailTemplates
};
