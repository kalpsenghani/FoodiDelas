const { sendEmail } = require('../emailService');
const logger = require('../../utils/logger');

// Process email jobs from the queue
const processEmailJob = async (job) => {
  try {
    const { to, subject, template, data, attachments, priority, scheduledFor } = job.data;
    
    logger.info(`Processing email job ${job.id}`, {
      to,
      subject,
      template,
      priority,
      scheduledFor
    });
    
    // Check if email is scheduled for future delivery
    if (scheduledFor && new Date(scheduledFor) > new Date()) {
      logger.info(`Email job ${job.id} scheduled for future delivery: ${scheduledFor}`);
      return { status: 'scheduled', scheduledFor };
    }
    
    // Send the email
    const result = await sendEmail({
      to,
      subject,
      template,
      data,
      attachments,
      priority
    });
    
    logger.info(`Email job ${job.id} completed successfully`, {
      messageId: result.messageId,
      to,
      subject
    });
    
    return {
      status: 'completed',
      messageId: result.messageId,
      result
    };
    
  } catch (error) {
    logger.error(`Email job ${job.id} failed:`, error);
    
    // Determine if we should retry based on error type
    const shouldRetry = isRetryableError(error);
    
    if (shouldRetry && job.attemptsMade < job.opts.attempts) {
      logger.info(`Email job ${job.id} will be retried (attempt ${job.attemptsMade + 1}/${job.opts.attempts})`);
      throw error; // This will trigger a retry
    } else {
      logger.error(`Email job ${job.id} failed permanently after ${job.attemptsMade} attempts`);
      return {
        status: 'failed',
        error: error.message,
        attempts: job.attemptsMade
      };
    }
  }
};

// Process bulk email jobs
const processBulkEmailJob = async (job) => {
  try {
    const { emails, batchSize = 10 } = job.data;
    
    logger.info(`Processing bulk email job ${job.id}`, {
      totalEmails: emails.length,
      batchSize
    });
    
    const results = {
      total: emails.length,
      successful: 0,
      failed: 0,
      errors: []
    };
    
    // Process emails in batches to avoid overwhelming the email service
    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize);
      
      // Update job progress
      const progress = Math.round((i / emails.length) * 100);
      await job.progress(progress);
      
      // Process batch concurrently
      const batchPromises = batch.map(async (emailData, batchIndex) => {
        try {
          const result = await sendEmail(emailData);
          results.successful++;
          return { success: true, index: i + batchIndex, result };
        } catch (error) {
          results.failed++;
          results.errors.push({
            index: i + batchIndex,
            error: error.message,
            emailData
          });
          return { success: false, index: i + batchIndex, error: error.message };
        }
      });
      
      await Promise.all(batchPromises);
      
      // Add small delay between batches to avoid rate limiting
      if (i + batchSize < emails.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    // Update final progress
    await job.progress(100);
    
    logger.info(`Bulk email job ${job.id} completed`, results);
    
    return {
      status: 'completed',
      results
    };
    
  } catch (error) {
    logger.error(`Bulk email job ${job.id} failed:`, error);
    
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

// Process scheduled email jobs
const processScheduledEmailJob = async (job) => {
  try {
    const { emailData, scheduledFor } = job.data;
    
    logger.info(`Processing scheduled email job ${job.id}`, {
      scheduledFor,
      to: emailData.to
    });
    
    // Check if it's time to send the email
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
    
    // Send the email
    const result = await sendEmail(emailData);
    
    logger.info(`Scheduled email job ${job.id} sent successfully`, {
      messageId: result.messageId,
      to: emailData.to
    });
    
    return {
      status: 'completed',
      messageId: result.messageId,
      result
    };
    
  } catch (error) {
    logger.error(`Scheduled email job ${job.id} failed:`, error);
    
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

// Process email template rendering jobs
const processEmailTemplateJob = async (job) => {
  try {
    const { template, data, variables } = job.data;
    
    logger.info(`Processing email template job ${job.id}`, {
      template,
      variables: Object.keys(variables || {})
    });
    
    // This would typically involve rendering the email template
    // For now, we'll just return a success status
    const renderedContent = {
      subject: `Template: ${template}`,
      html: `<p>Email template ${template} rendered successfully</p>`,
      text: `Email template ${template} rendered successfully`
    };
    
    logger.info(`Email template job ${job.id} completed successfully`);
    
    return {
      status: 'completed',
      renderedContent
    };
    
  } catch (error) {
    logger.error(`Email template job ${job.id} failed:`, error);
    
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

// Process email cleanup jobs
const processEmailCleanupJob = async (job) => {
  try {
    const { daysOld = 30 } = job.data;
    
    logger.info(`Processing email cleanup job ${job.id}`, {
      daysOld
    });
    
    // This would typically involve cleaning up old email records
    // For now, we'll just return a success status
    const cleanupResult = {
      cleanedRecords: 0,
      daysOld
    };
    
    logger.info(`Email cleanup job ${job.id} completed successfully`, cleanupResult);
    
    return {
      status: 'completed',
      cleanupResult
    };
    
  } catch (error) {
    logger.error(`Email cleanup job ${job.id} failed:`, error);
    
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
    'INTERNAL_SERVER_ERROR'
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
  processEmailJob,
  processBulkEmailJob,
  processScheduledEmailJob,
  processEmailTemplateJob,
  processEmailCleanupJob
};

