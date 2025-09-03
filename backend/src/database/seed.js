const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

// Seed data
const seedData = {
  users: [
    {
      email: 'admin@foodideals.com',
      password: 'Admin123!',
      firstName: 'Admin',
      lastName: 'User',
      phone: '+1234567890',
      currentTier: 'PLATINUM',
      isActive: true,
      emailVerified: true
    },
    {
      email: 'user@foodideals.com',
      password: 'User123!',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1234567891',
      currentTier: 'GOLD',
      isActive: true,
      emailVerified: true
    },
    {
      email: 'restaurant@foodideals.com',
      password: 'Restaurant123!',
      firstName: 'Restaurant',
      lastName: 'Owner',
      phone: '+1234567892',
      currentTier: 'SILVER',
      isActive: true,
      emailVerified: true
    }
  ],
  restaurants: [
    {
      email: 'pizzapalace@foodideals.com',
      password: 'Pizza123!',
      businessName: 'Pizza Palace',
      displayName: 'Pizza Palace',
      description: 'Best pizza in town with authentic Italian recipes',
      phone: '+1234567893',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      country: 'USA',
      zipCode: '10001',
      coordinates: '{"lat": 40.7589, "lng": -73.9851}',
      cuisineTypes: 'Italian,Pizza',
      priceRange: '$$',
      businessHours: '{"monday": {"open": "11:00", "close": "22:00"}, "tuesday": {"open": "11:00", "close": "22:00"}, "wednesday": {"open": "11:00", "close": "22:00"}, "thursday": {"open": "11:00", "close": "22:00"}, "friday": {"open": "11:00", "close": "23:00"}, "saturday": {"open": "11:00", "close": "23:00"}, "sunday": {"open": "12:00", "close": "21:00"}}',
      amenities: 'WiFi,Parking,Delivery',
      isVerified: true,
      verificationStatus: 'APPROVED',
      subscriptionPlan: 'PREMIUM'
    },
    {
      email: 'sushibar@foodideals.com',
      password: 'Sushi123!',
      businessName: 'Sushi Bar',
      displayName: 'Sushi Bar',
      description: 'Fresh sushi and Japanese cuisine',
      phone: '+1234567894',
      address: '456 Oak Ave',
      city: 'New York',
      state: 'NY',
      country: 'USA',
      zipCode: '10002',
      coordinates: '{"lat": 40.7505, "lng": -73.9934}',
      cuisineTypes: 'Japanese,Sushi',
      priceRange: '$$$',
      businessHours: '{"monday": {"open": "12:00", "close": "21:00"}, "tuesday": {"open": "12:00", "close": "21:00"}, "wednesday": {"open": "12:00", "close": "21:00"}, "thursday": {"open": "12:00", "close": "21:00"}, "friday": {"open": "12:00", "close": "22:00"}, "saturday": {"open": "12:00", "close": "22:00"}, "sunday": {"open": "12:00", "close": "20:00"}}',
      amenities: 'WiFi,Reservations',
      isVerified: true,
      verificationStatus: 'APPROVED',
      subscriptionPlan: 'BASIC'
    }
  ],
  offers: [
    {
      restaurantId: 'cmf2v0bke0003v3oqvjreknd1', // Pizza Palace
      title: '2 for 1 Pizza Deal',
      description: 'Buy one pizza, get one free! Valid on any medium or large pizza.',
      terms: 'Valid Monday-Thursday. Cannot be combined with other offers.',
      discountType: 'BOGO',
      discountValue: 0,
      originalPrice: 25.99,
      finalPrice: 25.99,
      minimumOrder: 25.99,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      validDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY'],
      validHours: { start: '11:00', end: '22:00' },
      maxRedemptions: 100,
      maxPerUser: 1,
      isActive: true,
      isApproved: true
    },
    {
      restaurantId: 'cmf2v0bke0003v3oqvjreknd1', // Pizza Palace
      title: '20% Off All Pizzas',
      description: 'Get 20% off any pizza order over $30',
      terms: 'Valid on orders over $30. Cannot be combined with other offers.',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      originalPrice: 30.00,
      finalPrice: 24.00,
      minimumOrder: 30.00,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
      validDays: 'FRIDAY,SATURDAY,SUNDAY',
      validHours: '{"start": "16:00", "end": "23:00"}',
      maxRedemptions: 200,
      maxPerUser: 2,
      isActive: true,
      isApproved: true
    },
    {
      restaurantId: 'cmf2v0cb70004v3oqa1doa54w', // Sushi Bar
      title: 'Lunch Special',
      description: 'Any sushi roll + miso soup for $15',
      terms: 'Valid Monday-Friday 12:00-15:00. Dine-in only.',
      discountType: 'FIXED_AMOUNT',
      discountValue: 5,
      originalPrice: 20.00,
      finalPrice: 15.00,
      minimumOrder: 15.00,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
      validDays: 'MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY',
      validHours: '{"start": "12:00", "end": "15:00"}',
      maxRedemptions: 50,
      maxPerUser: 1,
      isActive: true,
      isApproved: true
    }
  ],
  achievements: [
    {
      name: 'First Offer',
      description: 'Redeem your first offer',
      category: 'EXPLORER',
      iconUrl: '/achievements/first-offer.png',
      requirements: '{"type": "OFFER_COUNT", "value": 1}',
      pointsReward: 50
    },
    {
      name: 'Regular Customer',
      description: 'Redeem 10 offers',
      category: 'EXPLORER',
      iconUrl: '/achievements/regular-customer.png',
      requirements: '{"type": "OFFER_COUNT", "value": 10}',
      pointsReward: 200
    },
    {
      name: 'Review Master',
      description: 'Write 5 reviews',
      category: 'SOCIALIZER',
      iconUrl: '/achievements/review-master.png',
      requirements: '{"type": "REVIEW_COUNT", "value": 5}',
      pointsReward: 100
    },
    {
      name: 'Check-in Champion',
      description: 'Check in at 5 different restaurants',
      category: 'EXPLORER',
      iconUrl: '/achievements/checkin-champion.png',
      requirements: '{"type": "CHECKIN_COUNT", "value": 5}',
      pointsReward: 150
    }
  ]
};

// Seed functions
async function seedUsers() {
  logger.info('Seeding users...');
  
  for (const userData of seedData.users) {
    const { password, ...userWithoutPassword } = userData;
    const hashedPassword = await bcrypt.hash(password, 12);
    
    await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        ...userWithoutPassword,
        password: hashedPassword
      }
    });
  }
  
  logger.info('✅ Users seeded successfully');
}

async function seedRestaurants() {
  logger.info('Seeding restaurants...');
  
  for (const restaurantData of seedData.restaurants) {
    const { password, ...restaurantWithoutPassword } = restaurantData;
    const hashedPassword = await bcrypt.hash(password, 12);
    
    await prisma.restaurant.upsert({
      where: { email: restaurantData.email },
      update: {},
      create: {
        ...restaurantWithoutPassword,
        password: hashedPassword
      }
    });
  }
  
  logger.info('✅ Restaurants seeded successfully');
}

async function seedOffers() {
  logger.info('Seeding offers...');
  
  for (const offerData of seedData.offers) {
    // Convert arrays and objects to strings for SQLite
    const processedOfferData = {
      ...offerData,
      validDays: Array.isArray(offerData.validDays) ? offerData.validDays.join(',') : offerData.validDays,
      validHours: typeof offerData.validHours === 'object' ? JSON.stringify(offerData.validHours) : offerData.validHours
    };
    
    await prisma.offer.upsert({
      where: { 
        id: `offer-${offerData.restaurantId}-${Date.now()}-${Math.random()}`
      },
      update: {},
      create: processedOfferData
    });
  }
  
  logger.info('✅ Offers seeded successfully');
}

async function seedAchievements() {
  logger.info('Seeding achievements...');
  
  for (const achievementData of seedData.achievements) {
    await prisma.achievement.upsert({
      where: { name: achievementData.name },
      update: {},
      create: achievementData
    });
  }
  
  logger.info('✅ Achievements seeded successfully');
}

// Main seed function
async function seedDatabase() {
  try {
    logger.info('🌱 Starting database seeding...');
    
    // Seed in order due to dependencies
    await seedUsers();
    await seedRestaurants();
    await seedOffers();
    await seedAchievements();
    
    logger.info('🎉 Database seeding completed successfully!');
    
  } catch (error) {
    logger.error('❌ Database seeding failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      logger.info('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
