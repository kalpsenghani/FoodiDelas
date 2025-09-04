const jwt = require('jsonwebtoken');
const { prisma } = require('../config/database');
const { cache } = require('../config/redis');
const logger = require('../utils/logger');

// JWT Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        emailVerified: true,
        currentTier: true,
        subscriptionPlan: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    if (!user.emailVerified) {
      return res.status(401).json({
        success: false,
        message: 'Email not verified'
      });
    }

    // Add user to request object
    req.user = user;
    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    logger.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// Restaurant authentication middleware
const authenticateRestaurant = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if restaurant exists and is active
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: decoded.restaurantId },
      select: {
        id: true,
        email: true,
        businessName: true,
        displayName: true,
        isActive: true,
        emailVerified: true,
        isVerified: true,
        subscriptionPlan: true,
        subscriptionExpiry: true
      }
    });

    if (!restaurant) {
      return res.status(401).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    if (!restaurant.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Restaurant account is deactivated'
      });
    }

    if (!restaurant.emailVerified) {
      return res.status(401).json({
        success: false,
        message: 'Restaurant email not verified'
      });
    }

    // Add restaurant to request object
    req.restaurant = restaurant;
    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    logger.error('Restaurant authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// Admin authentication middleware
const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user exists and is admin
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        emailVerified: true,
        currentTier: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Check if user is admin (you can add an isAdmin field to User model)
    // For now, we'll check if user is PLATINUM tier
    if (user.currentTier !== 'PLATINUM') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    // Add user to request object
    req.user = user;
    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    logger.error('Admin authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// Optional authentication middleware (for endpoints that work with or without auth)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      // No token provided, continue without user
      req.user = null;
      return next();
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        emailVerified: true,
        currentTier: true
      }
    });

    if (user && user.isActive && user.emailVerified) {
      req.user = user;
    } else {
      req.user = null;
    }

    next();

  } catch (error) {
    // Token is invalid, but we don't want to fail the request
    req.user = null;
    next();
  }
};

// Rate limiting middleware for specific endpoints
const createRateLimiter = (windowMs, max, message) => {
  const rateLimit = require('express-rate-limit');
  
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
  });
};

// Specific rate limiters
const authRateLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  5, // 5 attempts
  'Too many authentication attempts, please try again later'
);

const apiRateLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  100, // 100 requests
  'Too many requests, please try again later'
);

const uploadRateLimiter = createRateLimiter(
  60 * 60 * 1000, // 1 hour
  10, // 10 uploads
  'Too many uploads, please try again later'
);

// Check if user has sufficient points
const checkPointsBalance = (requiredPoints) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { points: true }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      if (user.points < requiredPoints) {
        return res.status(400).json({
          success: false,
          message: `Insufficient points. Required: ${requiredPoints}, Available: ${user.points}`
        });
      }

      next();
    } catch (error) {
      logger.error('Points balance check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to check points balance'
      });
    }
  };
};

// Check if user has required tier
const checkUserTier = (requiredTiers) => {
  return async (req, res, next) => {
    try {
      const userTier = req.user.currentTier;
      
      if (!requiredTiers.includes(userTier)) {
        return res.status(403).json({
          success: false,
          message: `This feature requires ${requiredTiers.join(' or ')} tier membership`
        });
      }

      next();
    } catch (error) {
      logger.error('User tier check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to check user tier'
      });
    }
  };
};

// Check if restaurant has required subscription
const checkRestaurantSubscription = (requiredPlans) => {
  return async (req, res, next) => {
    try {
      const restaurantPlan = req.restaurant.subscriptionPlan;
      
      if (!requiredPlans.includes(restaurantPlan)) {
        return res.status(403).json({
          success: false,
          message: `This feature requires ${requiredPlans.join(' or ')} subscription`
        });
      }

      // Check if subscription is expired
      if (req.restaurant.subscriptionExpiry && new Date() > req.restaurant.subscriptionExpiry) {
        return res.status(403).json({
          success: false,
          message: 'Your subscription has expired. Please renew to continue using premium features.'
        });
      }

      next();
    } catch (error) {
      logger.error('Restaurant subscription check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to check subscription status'
      });
    }
  };
};

// Log API requests for analytics
const logApiRequest = (req, res, next) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id || null,
      timestamp: new Date().toISOString()
    };

    logger.info('API Request', logData);
  });

  next();
};

module.exports = {
  authenticateToken,
  authenticateRestaurant,
  authenticateAdmin,
  optionalAuth,
  authRateLimiter,
  apiRateLimiter,
  uploadRateLimiter,
  checkPointsBalance,
  checkUserTier,
  checkRestaurantSubscription,
  logApiRequest
};

