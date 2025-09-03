const { prisma } = require('../../config/database');
const { cache } = require('../../config/redis');
const logger = require('../../utils/logger');

// Process payment processing jobs
const processPaymentJob = async (job) => {
  try {
    const { paymentId, paymentData, paymentMethod } = job.data;
    
    logger.info(`Processing payment job ${job.id}`, {
      paymentId,
      paymentMethod,
      amount: paymentData.amount
    });
    
    // Process the payment
    const result = await processPayment(paymentData, paymentMethod);
    
    // Update payment record
    await prisma.transaction.update({
      where: { id: paymentId },
      data: {
        status: result.success ? 'COMPLETED' : 'FAILED',
        stripeTransactionId: result.stripeTransactionId,
        metadata: {
          ...result,
          processedAt: new Date().toISOString()
        }
      }
    });
    
    // If payment successful, award points or activate subscription
    if (result.success) {
      await handleSuccessfulPayment(paymentId, paymentData, result);
    }
    
    logger.info(`Payment job ${job.id} completed successfully`, {
      paymentId,
      success: result.success,
      stripeTransactionId: result.stripeTransactionId
    });
    
    return {
      status: 'completed',
      paymentId,
      result
    };
    
  } catch (error) {
    logger.error(`Payment job ${job.id} failed:`, error);
    
    // Update payment record as failed
    try {
      await prisma.transaction.update({
        where: { id: job.data.paymentId },
        data: {
          status: 'FAILED',
          metadata: {
            error: error.message,
            failedAt: new Date().toISOString()
          }
        }
      });
    } catch (updateError) {
      logger.error('Failed to update payment record:', updateError);
    }
    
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

// Process subscription renewal jobs
const processSubscriptionRenewalJob = async (job) => {
  try {
    const { subscriptionId, userId, planDetails } = job.data;
    
    logger.info(`Processing subscription renewal job ${job.id}`, {
      subscriptionId,
      userId,
      plan: planDetails.plan
    });
    
    // Process subscription renewal
    const result = await processSubscriptionRenewal(subscriptionId, planDetails);
    
    if (result.success) {
      // Update user subscription
      await prisma.user.update({
        where: { id: userId },
        data: {
          subscriptionPlan: planDetails.plan,
          subscriptionExpiry: result.newExpiryDate
        }
      });
      
      // Create renewal transaction record
      await prisma.transaction.create({
        data: {
          userId,
          type: 'SUBSCRIPTION',
          amount: planDetails.amount,
          currency: 'USD',
          status: 'COMPLETED',
          stripeTransactionId: result.stripeTransactionId,
          description: `Subscription renewal - ${planDetails.plan}`,
          metadata: {
            subscriptionId,
            plan: planDetails.plan,
            renewedAt: new Date().toISOString()
          }
        }
      });
      
      logger.info(`Subscription renewal job ${job.id} completed successfully`, {
        subscriptionId,
        userId,
        plan: planDetails.plan
      });
    }
    
    return {
      status: 'completed',
      subscriptionId,
      result
    };
    
  } catch (error) {
    logger.error(`Subscription renewal job ${job.id} failed:`, error);
    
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

// Process refund jobs
const processRefundJob = async (job) => {
  try {
    const { refundId, transactionId, amount, reason } = job.data;
    
    logger.info(`Processing refund job ${job.id}`, {
      refundId,
      transactionId,
      amount,
      reason
    });
    
    // Process the refund
    const result = await processRefund(transactionId, amount, reason);
    
    if (result.success) {
      // Update transaction status
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'REFUNDED',
          metadata: {
            ...result,
            refundedAt: new Date().toISOString(),
            refundReason: reason
          }
        }
      });
      
      // Create refund record
      await prisma.transaction.create({
        data: {
          userId: result.userId,
          type: 'REFUND',
          amount: -amount, // Negative amount for refund
          currency: 'USD',
          status: 'COMPLETED',
          stripeTransactionId: result.stripeRefundId,
          description: `Refund for transaction ${transactionId}`,
          metadata: {
            originalTransactionId: transactionId,
            refundId,
            reason,
            refundedAt: new Date().toISOString()
          }
        }
      });
      
      // Handle points reversal if applicable
      if (result.pointsReversed) {
        await reversePoints(result.userId, result.pointsReversed, 'REFUND');
      }
      
      logger.info(`Refund job ${job.id} completed successfully`, {
        refundId,
        transactionId,
        amount
      });
    }
    
    return {
      status: 'completed',
      refundId,
      result
    };
    
  } catch (error) {
    logger.error(`Refund job ${job.id} failed:`, error);
    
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

// Process payment webhook jobs
const processPaymentWebhookJob = async (job) => {
  try {
    const { webhookData, eventType } = job.data;
    
    logger.info(`Processing payment webhook job ${job.id}`, {
      eventType,
      webhookId: webhookData.id
    });
    
    let result;
    
    // Process webhook based on event type
    switch (eventType) {
      case 'payment_intent.succeeded':
        result = await handlePaymentSuccess(webhookData);
        break;
      case 'payment_intent.payment_failed':
        result = await handlePaymentFailure(webhookData);
        break;
      case 'invoice.payment_succeeded':
        result = await handleSubscriptionPaymentSuccess(webhookData);
        break;
      case 'invoice.payment_failed':
        result = await handleSubscriptionPaymentFailure(webhookData);
        break;
      case 'customer.subscription.deleted':
        result = await handleSubscriptionCancellation(webhookData);
        break;
      default:
        logger.warn(`Unhandled webhook event type: ${eventType}`);
        result = { success: true, message: 'Event type not handled' };
    }
    
    logger.info(`Payment webhook job ${job.id} completed successfully`, {
      eventType,
      result
    });
    
    return {
      status: 'completed',
      eventType,
      result
    };
    
  } catch (error) {
    logger.error(`Payment webhook job ${job.id} failed:`, error);
    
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

// Process payment reconciliation jobs
const processPaymentReconciliationJob = async (job) => {
  try {
    const { dateRange, reconciliationType } = job.data;
    
    logger.info(`Processing payment reconciliation job ${job.id}`, {
      dateRange,
      reconciliationType
    });
    
    let result;
    
    // Process reconciliation based on type
    switch (reconciliationType) {
      case 'daily':
        result = await performDailyReconciliation(dateRange);
        break;
      case 'weekly':
        result = await performWeeklyReconciliation(dateRange);
        break;
      case 'monthly':
        result = await performMonthlyReconciliation(dateRange);
        break;
      default:
        throw new Error(`Unknown reconciliation type: ${reconciliationType}`);
    }
    
    logger.info(`Payment reconciliation job ${job.id} completed successfully`, {
      reconciliationType,
      result
    });
    
    return {
      status: 'completed',
      reconciliationType,
      result
    };
    
  } catch (error) {
    logger.error(`Payment reconciliation job ${job.id} failed:`, error);
    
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

// Helper functions for payment processing
const processPayment = async (paymentData, paymentMethod) => {
  try {
    // This would integrate with Stripe or other payment processor
    // For now, we'll simulate payment processing
    
    const { amount, currency, description } = paymentData;
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate payment success/failure
    const success = Math.random() > 0.1; // 90% success rate
    
    if (success) {
      return {
        success: true,
        stripeTransactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        amount,
        currency,
        description,
        processedAt: new Date().toISOString()
      };
    } else {
      throw new Error('Payment failed - insufficient funds');
    }
    
  } catch (error) {
    logger.error('Payment processing failed:', error);
    throw error;
  }
};

const processSubscriptionRenewal = async (subscriptionId, planDetails) => {
  try {
    // This would integrate with Stripe subscription renewal
    // For now, we'll simulate renewal processing
    
    const { amount, plan } = planDetails;
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate renewal success
    const success = Math.random() > 0.05; // 95% success rate
    
    if (success) {
      const newExpiryDate = new Date();
      newExpiryDate.setMonth(newExpiryDate.getMonth() + 1);
      
      return {
        success: true,
        stripeTransactionId: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        newExpiryDate,
        amount,
        plan
      };
    } else {
      throw new Error('Subscription renewal failed');
    }
    
  } catch (error) {
    logger.error('Subscription renewal failed:', error);
    throw error;
  }
};

const processRefund = async (transactionId, amount, reason) => {
  try {
    // This would integrate with Stripe refund processing
    // For now, we'll simulate refund processing
    
    // Get original transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      select: { userId: true, amount: true }
    });
    
    if (!transaction) {
      throw new Error('Transaction not found');
    }
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate refund success
    const success = Math.random() > 0.05; // 95% success rate
    
    if (success) {
      return {
        success: true,
        stripeRefundId: `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: transaction.userId,
        amount,
        reason,
        pointsReversed: amount >= 10 ? Math.floor(amount / 10) : 0 // Convert amount to points
      };
    } else {
      throw new Error('Refund processing failed');
    }
    
  } catch (error) {
    logger.error('Refund processing failed:', error);
    throw error;
  }
};

// Webhook handlers
const handlePaymentSuccess = async (webhookData) => {
  try {
    const { payment_intent } = webhookData;
    
    // Update transaction status
    await prisma.transaction.updateMany({
      where: {
        stripeTransactionId: payment_intent.id
      },
      data: {
        status: 'COMPLETED',
        metadata: {
          webhookProcessed: true,
          processedAt: new Date().toISOString()
        }
      }
    });
    
    return { success: true, message: 'Payment success webhook processed' };
    
  } catch (error) {
    logger.error('Failed to handle payment success webhook:', error);
    throw error;
  }
};

const handlePaymentFailure = async (webhookData) => {
  try {
    const { payment_intent } = webhookData;
    
    // Update transaction status
    await prisma.transaction.updateMany({
      where: {
        stripeTransactionId: payment_intent.id
      },
      data: {
        status: 'FAILED',
        metadata: {
          webhookProcessed: true,
          failureReason: payment_intent.last_payment_error?.message,
          processedAt: new Date().toISOString()
        }
      }
    });
    
    return { success: true, message: 'Payment failure webhook processed' };
    
  } catch (error) {
    logger.error('Failed to handle payment failure webhook:', error);
    throw error;
  }
};

const handleSubscriptionPaymentSuccess = async (webhookData) => {
  try {
    const { invoice } = webhookData;
    
    // Update subscription status
    // This would typically update user subscription details
    
    return { success: true, message: 'Subscription payment success webhook processed' };
    
  } catch (error) {
    logger.error('Failed to handle subscription payment success webhook:', error);
    throw error;
  }
};

const handleSubscriptionPaymentFailure = async (webhookData) => {
  try {
    const { invoice } = webhookData;
    
    // Handle subscription payment failure
    // This would typically send notifications and update subscription status
    
    return { success: true, message: 'Subscription payment failure webhook processed' };
    
  } catch (error) {
    logger.error('Failed to handle subscription payment failure webhook:', error);
    throw error;
  }
};

const handleSubscriptionCancellation = async (webhookData) => {
  try {
    const { subscription } = webhookData;
    
    // Handle subscription cancellation
    // This would typically update user subscription status
    
    return { success: true, message: 'Subscription cancellation webhook processed' };
    
  } catch (error) {
    logger.error('Failed to handle subscription cancellation webhook:', error);
    throw error;
  }
};

// Payment reconciliation helpers
const performDailyReconciliation = async (dateRange) => {
  // Implementation for daily payment reconciliation
  return {
    type: 'daily',
    dateRange,
    reconciledTransactions: 0,
    discrepancies: []
  };
};

const performWeeklyReconciliation = async (dateRange) => {
  // Implementation for weekly payment reconciliation
  return {
    type: 'weekly',
    dateRange,
    reconciledTransactions: 0,
    discrepancies: []
  };
};

const performMonthlyReconciliation = async (dateRange) => {
  // Implementation for monthly payment reconciliation
  return {
    type: 'monthly',
    dateRange,
    reconciledTransactions: 0,
    discrepancies: []
  };
};

// Helper functions for successful payments
const handleSuccessfulPayment = async (paymentId, paymentData, result) => {
  try {
    const { type, amount, userId } = paymentData;
    
    if (type === 'POINTS_PURCHASE') {
      // Award points to user
      const pointsToAward = Math.floor(amount * 10); // $1 = 10 points
      
      await prisma.user.update({
        where: { id: userId },
        data: {
          points: {
            increment: pointsToAward
          },
          totalPointsEarned: {
            increment: pointsToAward
          }
        }
      });
      
      // Create points transaction record
      await prisma.pointsTransaction.create({
        data: {
          userId,
          type: 'EARNED',
          amount: pointsToAward,
          source: 'POINTS_PURCHASE',
          sourceId: paymentId,
          description: `Points purchased - $${amount}`
        }
      });
      
      logger.info(`Awarded ${pointsToAward} points to user ${userId} for payment ${paymentId}`);
      
    } else if (type === 'SUBSCRIPTION') {
      // Update user subscription
      await prisma.user.update({
        where: { id: userId },
        data: {
          subscriptionPlan: paymentData.plan,
          subscriptionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
        }
      });
      
      logger.info(`Updated subscription for user ${userId} to ${paymentData.plan}`);
    }
    
  } catch (error) {
    logger.error('Failed to handle successful payment:', error);
    throw error;
  }
};

// Helper function to reverse points
const reversePoints = async (userId, points, reason) => {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        points: {
          decrement: points
        }
      }
    });
    
    // Create points transaction record
    await prisma.pointsTransaction.create({
      data: {
        userId,
        type: 'REDEEMED',
        amount: -points,
        source: 'REFUND',
        description: `Points reversed - ${reason}`
      }
    });
    
    logger.info(`Reversed ${points} points for user ${userId} due to ${reason}`);
    
  } catch (error) {
    logger.error('Failed to reverse points:', error);
    throw error;
  }
};

// Export processors
module.exports = {
  processPaymentJob,
  processSubscriptionRenewalJob,
  processRefundJob,
  processPaymentWebhookJob,
  processPaymentReconciliationJob
};

