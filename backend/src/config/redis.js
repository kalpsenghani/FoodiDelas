const Redis = require('redis');
const logger = require('../utils/logger');

// Create Redis client
const redisClient = Redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    connectTimeout: 10000,
    lazyConnect: true,
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        logger.error('Redis max reconnection attempts reached');
        return new Error('Redis max reconnection attempts reached');
      }
      return Math.min(retries * 100, 3000);
    },
  },
  retry_delay_on_failover: 100,
  enable_offline_queue: false,
});

// Redis connection events
redisClient.on('connect', () => {
  logger.info('✅ Redis client connected');
});

redisClient.on('ready', () => {
  logger.info('✅ Redis client ready');
});

redisClient.on('error', (err) => {
  logger.error('❌ Redis client error:', err);
});

redisClient.on('end', () => {
  logger.info('Redis client connection ended');
});

redisClient.on('reconnecting', () => {
  logger.info('Redis client reconnecting...');
});

// Connect to Redis
async function connectRedis() {
  try {
    await redisClient.connect();
    logger.info('✅ Redis connected successfully');
    
    // Test Redis connection
    await redisClient.ping();
    logger.info('✅ Redis connection test passed');
    
  } catch (error) {
    logger.error('❌ Redis connection failed:', error);
    throw error;
  }
}

// Disconnect from Redis
async function disconnectRedis() {
  try {
    await redisClient.quit();
    logger.info('✅ Redis disconnected successfully');
  } catch (error) {
    logger.error('❌ Redis disconnection failed:', error);
  }
}

// Health check function
async function checkRedisHealth() {
  try {
    const pong = await redisClient.ping();
    if (pong === 'PONG') {
      return { status: 'healthy', timestamp: new Date().toISOString() };
    } else {
      return { status: 'unhealthy', error: 'Unexpected response', timestamp: new Date().toISOString() };
    }
  } catch (error) {
    logger.error('Redis health check failed:', error);
    return { status: 'unhealthy', error: error.message, timestamp: new Date().toISOString() };
  }
}

// Cache utility functions
const cache = {
  // Set cache with TTL
  async set(key, value, ttl = 3600) {
    try {
      const serializedValue = typeof value === 'string' ? value : JSON.stringify(value);
      await redisClient.setEx(key, ttl, serializedValue);
      return true;
    } catch (error) {
      logger.error('Cache set error:', error);
      return false;
    }
  },

  // Get cache value
  async get(key) {
    try {
      const value = await redisClient.get(key);
      if (!value) return null;
      
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      logger.error('Cache get error:', error);
      return null;
    }
  },

  // Delete cache key
  async del(key) {
    try {
      await redisClient.del(key);
      return true;
    } catch (error) {
      logger.error('Cache delete error:', error);
      return false;
    }
  },

  // Check if key exists
  async exists(key) {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Cache exists error:', error);
      return false;
    }
  },

  // Set multiple cache keys
  async mset(keyValuePairs, ttl = 3600) {
    try {
      const pipeline = redisClient.multi();
      
      for (const [key, value] of Object.entries(keyValuePairs)) {
        const serializedValue = typeof value === 'string' ? value : JSON.stringify(value);
        pipeline.setEx(key, ttl, serializedValue);
      }
      
      await pipeline.exec();
      return true;
    } catch (error) {
      logger.error('Cache mset error:', error);
      return false;
    }
  },

  // Get multiple cache keys
  async mget(keys) {
    try {
      const values = await redisClient.mGet(keys);
      return values.map(value => {
        if (!value) return null;
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      });
    } catch (error) {
      logger.error('Cache mget error:', error);
      return keys.map(() => null);
    }
  },

  // Increment counter
  async incr(key) {
    try {
      return await redisClient.incr(key);
    } catch (error) {
      logger.error('Cache incr error:', error);
      return 0;
    }
  },

  // Set hash field
  async hset(key, field, value) {
    try {
      const serializedValue = typeof value === 'string' ? value : JSON.stringify(value);
      await redisClient.hSet(key, field, serializedValue);
      return true;
    } catch (error) {
      logger.error('Cache hset error:', error);
      return false;
    }
  },

  // Get hash field
  async hget(key, field) {
    try {
      const value = await redisClient.hGet(key, field);
      if (!value) return null;
      
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      logger.error('Cache hget error:', error);
      return null;
    }
  },

  // Get all hash fields
  async hgetall(key) {
    try {
      const hash = await redisClient.hGetAll(key);
      const result = {};
      
      for (const [field, value] of Object.entries(hash)) {
        try {
          result[field] = JSON.parse(value);
        } catch {
          result[field] = value;
        }
      }
      
      return result;
    } catch (error) {
      logger.error('Cache hgetall error:', error);
      return {};
    }
  },
};

// Handle process termination
process.on('SIGINT', async () => {
  logger.info('SIGINT received, disconnecting Redis...');
  await disconnectRedis();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, disconnecting Redis...');
  await disconnectRedis();
  process.exit(0);
});

module.exports = {
  redisClient,
  connectRedis,
  disconnectRedis,
  checkRedisHealth,
  cache,
};

