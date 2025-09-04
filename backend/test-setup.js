const { PrismaClient } = require('@prisma/client');
const Redis = require('redis');
const logger = require('./src/utils/logger');

const prisma = new PrismaClient();
const redisClient = Redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

async function testSetup() {
  try {
    logger.info('🧪 Testing backend setup...');
    
    // Test database connection
    logger.info('Testing database connection...');
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    logger.info('✅ Database connection successful');
    
    // Test Redis connection
    logger.info('Testing Redis connection...');
    await redisClient.connect();
    await redisClient.ping();
    logger.info('✅ Redis connection successful');
    
    // Test basic database operations
    logger.info('Testing basic database operations...');
    
    // Test user count
    const userCount = await prisma.user.count();
    logger.info(`✅ User count: ${userCount}`);
    
    // Test restaurant count
    const restaurantCount = await prisma.restaurant.count();
    logger.info(`✅ Restaurant count: ${restaurantCount}`);
    
    // Test offer count
    const offerCount = await prisma.offer.count();
    logger.info(`✅ Offer count: ${offerCount}`);
    
    // Test achievement count
    const achievementCount = await prisma.achievement.count();
    logger.info(`✅ Achievement count: ${achievementCount}`);
    
    // Test Redis operations
    logger.info('Testing Redis operations...');
    await redisClient.set('test_key', 'test_value');
    const testValue = await redisClient.get('test_key');
    if (testValue === 'test_value') {
      logger.info('✅ Redis operations successful');
    } else {
      throw new Error('Redis value mismatch');
    }
    
    // Clean up test data
    await redisClient.del('test_key');
    
    logger.info('🎉 All tests passed! Backend setup is working correctly.');
    
  } catch (error) {
    logger.error('❌ Test failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    await redisClient.quit();
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testSetup()
    .then(() => {
      logger.info('Setup test completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Setup test failed:', error);
      process.exit(1);
    });
}

module.exports = { testSetup };

