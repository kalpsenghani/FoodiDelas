const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

// Create Prisma client instance
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
  errorFormat: 'pretty',
});

// Database connection function
async function connectDB() {
  try {
    await prisma.$connect();
    logger.info('✅ Database connected successfully');
    
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    logger.info('✅ Database connection test passed');
    
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    throw error;
  }
}

// Graceful shutdown function
async function disconnectDB() {
  try {
    await prisma.$disconnect();
    logger.info('✅ Database disconnected successfully');
  } catch (error) {
    logger.error('❌ Database disconnection failed:', error);
  }
}

// Health check function
async function checkDBHealth() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'healthy', timestamp: new Date().toISOString() };
  } catch (error) {
    logger.error('Database health check failed:', error);
    return { status: 'unhealthy', error: error.message, timestamp: new Date().toISOString() };
  }
}

// Handle process termination
process.on('SIGINT', async () => {
  logger.info('SIGINT received, disconnecting database...');
  await disconnectDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, disconnecting database...');
  await disconnectDB();
  process.exit(0);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', async (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  await disconnectDB();
  process.exit(1);
});

module.exports = {
  prisma,
  connectDB,
  disconnectDB,
  checkDBHealth,
};

