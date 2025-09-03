const express = require('express');
const { prisma } = require('../config/database');
const { redisClient } = require('../config/redis');
const logger = require('../utils/logger');

const router = express.Router();

// Health check endpoint
router.get('/', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      services: {}
    };

    // Check database health
    try {
      await prisma.$queryRaw`SELECT 1`;
      health.services.database = {
        status: 'healthy',
        responseTime: Date.now()
      };
    } catch (error) {
      health.services.database = {
        status: 'unhealthy',
        error: error.message
      };
      health.status = 'degraded';
    }

    // Check Redis health
    try {
      await redisClient.ping();
      health.services.redis = {
        status: 'healthy',
        responseTime: Date.now()
      };
    } catch (error) {
      health.services.redis = {
        status: 'unhealthy',
        error: error.message
      };
      health.status = 'degraded';
    }

    // Check memory usage
    const memUsage = process.memoryUsage();
    health.services.memory = {
      status: 'healthy',
      rss: Math.round(memUsage.rss / 1024 / 1024) + ' MB',
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024) + ' MB',
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024) + ' MB'
    };

    // Check CPU usage
    const startUsage = process.cpuUsage();
    health.services.cpu = {
      status: 'healthy',
      user: startUsage.user,
      system: startUsage.system
    };

    // Set appropriate HTTP status
    const statusCode = health.status === 'healthy' ? 200 : 503;
    
    res.status(statusCode).json(health);

  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Detailed health check
router.get('/detailed', async (req, res) => {
  try {
    const detailedHealth = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      services: {},
      system: {}
    };

    // Database detailed check
    try {
      const startTime = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      const responseTime = Date.now() - startTime;
      
      detailedHealth.services.database = {
        status: 'healthy',
        responseTime: `${responseTime}ms`,
        connection: 'active'
      };
    } catch (error) {
      detailedHealth.services.database = {
        status: 'unhealthy',
        error: error.message,
        connection: 'failed'
      };
      detailedHealth.status = 'degraded';
    }

    // Redis detailed check
    try {
      const startTime = Date.now();
      await redisClient.ping();
      const responseTime = Date.now() - startTime;
      
      detailedHealth.services.redis = {
        status: 'healthy',
        responseTime: `${responseTime}ms`,
        connection: 'active'
      };
    } catch (error) {
      detailedHealth.services.redis = {
        status: 'unhealthy',
        error: error.message,
        connection: 'failed'
      };
      detailedHealth.status = 'degraded';
    }

    // System information
    detailedHealth.system = {
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
      pid: process.pid,
      memory: {
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024) + ' MB',
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB',
        external: Math.round(process.memoryUsage().external / 1024 / 1024) + ' MB'
      },
      cpu: process.cpuUsage(),
      uptime: {
        process: process.uptime(),
        system: require('os').uptime()
      }
    };

    // Set appropriate HTTP status
    const statusCode = detailedHealth.status === 'healthy' ? 200 : 503;
    
    res.status(statusCode).json(detailedHealth);

  } catch (error) {
    logger.error('Detailed health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Readiness check (for Kubernetes)
router.get('/ready', async (req, res) => {
  try {
    // Check if all critical services are ready
    const checks = [];

    // Database check
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.push({ service: 'database', status: 'ready' });
    } catch (error) {
      checks.push({ service: 'database', status: 'not_ready', error: error.message });
    }

    // Redis check
    try {
      await redisClient.ping();
      checks.push({ service: 'redis', status: 'ready' });
    } catch (error) {
      checks.push({ service: 'redis', status: 'not_ready', error: error.message });
    }

    const allReady = checks.every(check => check.status === 'ready');
    const statusCode = allReady ? 200 : 503;

    res.status(statusCode).json({
      status: allReady ? 'ready' : 'not_ready',
      timestamp: new Date().toISOString(),
      checks
    });

  } catch (error) {
    logger.error('Readiness check failed:', error);
    res.status(503).json({
      status: 'not_ready',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Liveness check (for Kubernetes)
router.get('/live', (req, res) => {
  res.status(200).json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

module.exports = router;

