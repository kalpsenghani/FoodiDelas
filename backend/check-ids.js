const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkIds() {
  try {
    const restaurants = await prisma.restaurant.findMany({
      select: {
        id: true,
        email: true,
        businessName: true
      }
    });
    
    console.log('Restaurants:', restaurants);
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true
      }
    });
    
    console.log('Users:', users);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkIds();

