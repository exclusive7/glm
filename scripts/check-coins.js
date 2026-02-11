const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkCoins() {
  try {
    const coins = await prisma.coin.findMany({
      take: 10,
      select: {
        symbol: true,
        name: true,
        currentPrice: true
      }
    });
    
    console.log('Coins in database:');
    coins.forEach(coin => {
      console.log(`- ${coin.symbol}: ${coin.name} ($${coin.currentPrice})`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkCoins();