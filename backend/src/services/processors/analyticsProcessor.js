const { prisma } = require('../../config/database');
const { cache } = require('../../config/redis');
const logger = require('../../utils/logger');

// Process user analytics aggregation jobs
const processUserAnalyticsJob = async (job) => {
  try {
    const { userId, dateRange, metrics } = job.data;
    
    logger.info(`Processing user analytics job ${job.id}`, {
      userId,
      dateRange,
      metrics
    });
    
    const analytics = {};
    
    // Process requested metrics
    if (metrics.includes('points')) {
      analytics.points = await aggregateUserPoints(userId, dateRange);
    }
    
    if (metrics.includes('offers')) {
      analytics.offers = await aggregateUserOffers(userId, dateRange);
    }
    
    if (metrics.includes('checkins')) {
      analytics.checkins = await aggregateUserCheckins(userId, dateRange);
    }
    
    if (metrics.includes('reviews')) {
      analytics.reviews = await aggregateUserReviews(userId, dateRange);
    }
    
    if (metrics.includes('achievements')) {
      analytics.achievements = await aggregateUserAchievements(userId, dateRange);
    }
    
    // Cache analytics results
    const cacheKey = `user_analytics:${userId}:${dateRange.start}:${dateRange.end}`;
    await cache.set(cacheKey, analytics, 24 * 60 * 60); // 24 hours
    
    logger.info(`User analytics job ${job.id} completed successfully`, {
      userId,
      metrics: Object.keys(analytics)
    });
    
    return {
      status: 'completed',
      userId,
      analytics
    };
    
  } catch (error) {
    logger.error(`User analytics job ${job.id} failed:`, error);
    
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

// Process restaurant analytics aggregation jobs
const processRestaurantAnalyticsJob = async (job) => {
  try {
    const { restaurantId, dateRange, metrics } = job.data;
    
    logger.info(`Processing restaurant analytics job ${job.id}`, {
      restaurantId,
      dateRange,
      metrics
    });
    
    const analytics = {};
    
    // Process requested metrics
    if (metrics.includes('offers')) {
      analytics.offers = await aggregateRestaurantOffers(restaurantId, dateRange);
    }
    
    if (metrics.includes('redemptions')) {
      analytics.redemptions = await aggregateRestaurantRedemptions(restaurantId, dateRange);
    }
    
    if (metrics.includes('reviews')) {
      analytics.reviews = await aggregateRestaurantReviews(restaurantId, dateRange);
    }
    
    if (metrics.includes('checkins')) {
      analytics.checkins = await aggregateRestaurantCheckins(restaurantId, dateRange);
    }
    
    if (metrics.includes('revenue')) {
      analytics.revenue = await aggregateRestaurantRevenue(restaurantId, dateRange);
    }
    
    // Cache analytics results
    const cacheKey = `restaurant_analytics:${restaurantId}:${dateRange.start}:${dateRange.end}`;
    await cache.set(cacheKey, analytics, 24 * 60 * 60); // 24 hours
    
    logger.info(`Restaurant analytics job ${job.id} completed successfully`, {
      restaurantId,
      metrics: Object.keys(analytics)
    });
    
    return {
      status: 'completed',
      restaurantId,
      analytics
    };
    
  } catch (error) {
    logger.error(`Restaurant analytics job ${job.id} failed:`, error);
    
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

// Process system-wide analytics aggregation jobs
const processSystemAnalyticsJob = async (job) => {
  try {
    const { dateRange, metrics, aggregationType } = job.data;
    
    logger.info(`Processing system analytics job ${job.id}`, {
      dateRange,
      metrics,
      aggregationType
    });
    
    const analytics = {};
    
    // Process requested metrics
    if (metrics.includes('users')) {
      analytics.users = await aggregateSystemUsers(dateRange, aggregationType);
    }
    
    if (metrics.includes('restaurants')) {
      analytics.restaurants = await aggregateSystemRestaurants(dateRange, aggregationType);
    }
    
    if (metrics.includes('offers')) {
      analytics.offers = await aggregateSystemOffers(dateRange, aggregationType);
    }
    
    if (metrics.includes('redemptions')) {
      analytics.redemptions = await aggregateSystemRedemptions(dateRange, aggregationType);
    }
    
    if (metrics.includes('revenue')) {
      analytics.revenue = await aggregateSystemRevenue(dateRange, aggregationType);
    }
    
    // Cache analytics results
    const cacheKey = `system_analytics:${aggregationType}:${dateRange.start}:${dateRange.end}`;
    await cache.set(cacheKey, analytics, 24 * 60 * 60); // 24 hours
    
    logger.info(`System analytics job ${job.id} completed successfully`, {
      aggregationType,
      metrics: Object.keys(analytics)
    });
    
    return {
      status: 'completed',
      aggregationType,
      analytics
    };
    
  } catch (error) {
    logger.error(`System analytics job ${job.id} failed:`, error);
    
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

// Process report generation jobs
const processReportGenerationJob = async (job) => {
  try {
    const { reportType, parameters, format, recipients } = job.data;
    
    logger.info(`Processing report generation job ${job.id}`, {
      reportType,
      format,
      recipients: recipients?.length || 0
    });
    
    let reportData;
    
    // Generate report based on type
    switch (reportType) {
      case 'daily_summary':
        reportData = await generateDailySummaryReport(parameters);
        break;
      case 'weekly_analytics':
        reportData = await generateWeeklyAnalyticsReport(parameters);
        break;
      case 'monthly_revenue':
        reportData = await generateMonthlyRevenueReport(parameters);
        break;
      case 'user_engagement':
        reportData = await generateUserEngagementReport(parameters);
        break;
      case 'restaurant_performance':
        reportData = await generateRestaurantPerformanceReport(parameters);
        break;
      default:
        throw new Error(`Unknown report type: ${reportType}`);
    }
    
    // Format report
    const formattedReport = await formatReport(reportData, format);
    
    // Send report to recipients if specified
    if (recipients && recipients.length > 0) {
      await sendReportToRecipients(formattedReport, recipients, reportType);
    }
    
    // Store report in database
    const report = await prisma.auditLog.create({
      data: {
        entityType: 'REPORT',
        entityId: `report_${Date.now()}`,
        action: 'GENERATED',
        performedBy: 'SYSTEM',
        metadata: {
          reportType,
          parameters,
          format,
          recipients,
          generatedAt: new Date().toISOString()
        }
      }
    });
    
    logger.info(`Report generation job ${job.id} completed successfully`, {
      reportType,
      format,
      reportId: report.id
    });
    
    return {
      status: 'completed',
      reportType,
      reportId: report.id,
      reportData
    };
    
  } catch (error) {
    logger.error(`Report generation job ${job.id} failed:`, error);
    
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

// Process data export jobs
const processDataExportJob = async (job) => {
  try {
    const { exportType, filters, format, requestedBy } = job.data;
    
    logger.info(`Processing data export job ${job.id}`, {
      exportType,
      format,
      requestedBy
    });
    
    let exportData;
    
    // Export data based on type
    switch (exportType) {
      case 'user_data':
        exportData = await exportUserData(filters);
        break;
      case 'restaurant_data':
        exportData = await exportRestaurantData(filters);
        break;
      case 'offer_data':
        exportData = await exportOfferData(filters);
        break;
      case 'transaction_data':
        exportData = await exportTransactionData(filters);
        break;
      case 'analytics_data':
        exportData = await exportAnalyticsData(filters);
        break;
      default:
        throw new Error(`Unknown export type: ${exportType}`);
    }
    
    // Format export data
    const formattedExport = await formatExport(exportData, format);
    
    // Store export record
    const exportRecord = await prisma.auditLog.create({
      data: {
        entityType: 'EXPORT',
        entityId: `export_${Date.now()}`,
        action: 'GENERATED',
        performedBy: requestedBy || 'SYSTEM',
        metadata: {
          exportType,
          filters,
          format,
          recordCount: exportData.length,
          generatedAt: new Date().toISOString()
        }
      }
    });
    
    logger.info(`Data export job ${job.id} completed successfully`, {
      exportType,
      format,
      recordCount: exportData.length,
      exportId: exportRecord.id
    });
    
    return {
      status: 'completed',
      exportType,
      exportId: exportRecord.id,
      recordCount: exportData.length
    };
    
  } catch (error) {
    logger.error(`Data export job ${job.id} failed:`, error);
    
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

// Helper functions for analytics aggregation
const aggregateUserPoints = async (userId, dateRange) => {
  const { start, end } = dateRange;
  
  const pointsData = await prisma.pointsTransaction.aggregate({
    where: {
      userId,
      createdAt: {
        gte: new Date(start),
        lte: new Date(end)
      }
    },
    _sum: {
      amount: true
    },
    _count: true
  });
  
  return {
    totalEarned: pointsData._sum.amount || 0,
    transactionCount: pointsData._count || 0,
    period: { start, end }
  };
};

const aggregateUserOffers = async (userId, dateRange) => {
  const { start, end } = dateRange;
  
  const offerData = await prisma.offerRedemption.aggregate({
    where: {
      userId,
      createdAt: {
        gte: new Date(start),
        lte: new Date(end)
      }
    },
    _count: true
  });
  
  return {
    totalRedemptions: offerData._count || 0,
    period: { start, end }
  };
};

const aggregateUserCheckins = async (userId, dateRange) => {
  const { start, end } = dateRange;
  
  const checkinData = await prisma.checkIn.aggregate({
    where: {
      userId,
      createdAt: {
        gte: new Date(start),
        lte: new Date(end)
      }
    },
    _sum: {
      pointsEarned: true
    },
    _count: true
  });
  
  return {
    totalCheckins: checkinData._count || 0,
    totalPointsEarned: checkinData._sum.pointsEarned || 0,
    period: { start, end }
  };
};

const aggregateUserReviews = async (userId, dateRange) => {
  const { start, end } = dateRange;
  
  const reviewData = await prisma.review.aggregate({
    where: {
      userId,
      createdAt: {
        gte: new Date(start),
        lte: new Date(end)
      }
    },
    _avg: {
      rating: true
    },
    _count: true
  });
  
  return {
    totalReviews: reviewData._count || 0,
    averageRating: reviewData._avg.rating || 0,
    period: { start, end }
  };
};

const aggregateUserAchievements = async (userId, dateRange) => {
  const { start, end } = dateRange;
  
  const achievementData = await prisma.userAchievement.aggregate({
    where: {
      userId,
      unlockedAt: {
        gte: new Date(start),
        lte: new Date(end)
      }
    },
    _count: true
  });
  
  return {
    totalAchievements: achievementData._count || 0,
    period: { start, end }
  };
};

// Restaurant analytics helpers
const aggregateRestaurantOffers = async (restaurantId, dateRange) => {
  const { start, end } = dateRange;
  
  const offerData = await prisma.offer.aggregate({
    where: {
      restaurantId,
      createdAt: {
        gte: new Date(start),
        lte: new Date(end)
      }
    },
    _count: true
  });
  
  return {
    totalOffers: offerData._count || 0,
    period: { start, end }
  };
};

const aggregateRestaurantRedemptions = async (restaurantId, dateRange) => {
  const { start, end } = dateRange;
  
  const redemptionData = await prisma.offerRedemption.aggregate({
    where: {
      offer: {
        restaurantId
      },
      createdAt: {
        gte: new Date(start),
        lte: new Date(end)
      }
    },
    _count: true
  });
  
  return {
    totalRedemptions: redemptionData._count || 0,
    period: { start, end }
  };
};

// System analytics helpers
const aggregateSystemUsers = async (dateRange, aggregationType) => {
  const { start, end } = dateRange;
  
  const userData = await prisma.user.aggregate({
    where: {
      createdAt: {
        gte: new Date(start),
        lte: new Date(end)
      }
    },
    _count: true
  });
  
  return {
    totalUsers: userData._count || 0,
    period: { start, end },
    aggregationType
  };
};

// Report generation helpers
const generateDailySummaryReport = async (parameters) => {
  // Implementation for daily summary report
  return {
    type: 'daily_summary',
    date: new Date().toISOString().split('T')[0],
    summary: 'Daily summary report data'
  };
};

const generateWeeklyAnalyticsReport = async (parameters) => {
  // Implementation for weekly analytics report
  return {
    type: 'weekly_analytics',
    week: 'Week report data'
  };
};

// Export helpers
const exportUserData = async (filters) => {
  // Implementation for user data export
  return [];
};

const exportRestaurantData = async (filters) => {
  // Implementation for restaurant data export
  return [];
};

// Format helpers
const formatReport = async (data, format) => {
  // Implementation for report formatting
  return data;
};

const formatExport = async (data, format) => {
  // Implementation for export formatting
  return data;
};

const sendReportToRecipients = async (report, recipients, reportType) => {
  // Implementation for sending reports to recipients
  logger.info(`Sending ${reportType} report to ${recipients.length} recipients`);
};

// Export processors
module.exports = {
  processUserAnalyticsJob,
  processRestaurantAnalyticsJob,
  processSystemAnalyticsJob,
  processReportGenerationJob,
  processDataExportJob
};

