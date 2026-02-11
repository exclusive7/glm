const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedCoins() {
  try {
    console.log('Seeding coins data...');
    
    // Get top 100 cryptocurrencies from CoinGecko (free API)
    const response = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false');
    const coins = await response.json();
    
    for (const coin of coins) {
      await prisma.coin.upsert({
        where: { symbol: coin.symbol.toUpperCase() },
        update: {
          name: coin.name,
          currentPrice: coin.current_price,
          marketCap: coin.market_cap,
          volume24h: coin.total_volume,
          change24h: coin.price_change_percentage_24h,
          rank: coin.market_cap_rank,
        },
        create: {
          symbol: coin.symbol.toUpperCase(),
          name: coin.name,
          currentPrice: coin.current_price,
          marketCap: coin.market_cap,
          volume24h: coin.total_volume,
          change24h: coin.price_change_percentage_24h,
          rank: coin.market_cap_rank,
        }
      });
    }
    
    console.log('Successfully seeded coins data');
    
    // Create initial market data
    const totalMarketCap = coins.reduce((sum, coin) => sum + (coin.market_cap || 0), 0);
    const btcData = coins.find(c => c.symbol === 'btc');
    const ethData = coins.find(c => c.symbol === 'eth');
    
    const btcDominance = btcData ? (btcData.market_cap / totalMarketCap) * 100 : 55;
    const ethDominance = ethData ? (ethData.market_cap / totalMarketCap) * 100 : 18;
    
    await prisma.marketData.create({
      data: {
        totalMarketCap,
        total2MarketCap: totalMarketCap * (1 - btcDominance / 100),
        total3MarketCap: totalMarketCap * (1 - btcDominance / 100 - ethDominance / 100),
        btcDominance,
        ethDominance,
        fearGreedIndex: 50,
        averageRsiTop100: 50,
        altseasonIndex: 100 - btcDominance,
      }
    });
    
    console.log('Successfully created initial market data');
    
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedCoins();