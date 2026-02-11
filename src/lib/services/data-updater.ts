import { db } from '@/lib/db';
import { 
  fetchTopCoins, 
  fetchGlobalMarketData, 
  fetchPriceHistory,
  generateSignals,
  calculateRSI,
  type CoinData,
  type MarketData,
  type PriceHistory
} from './market-data';

// Update market data in the database
export async function updateMarketData(): Promise<void> {
  try {
    console.log('Updating market data...');
    
    // Fetch latest global market data
    const marketData = await fetchGlobalMarketData();
    
    // Store in database
    await db.marketData.create({
      data: {
        totalMarketCap: marketData.totalMarketCap,
        total2MarketCap: marketData.total2MarketCap,
        total3MarketCap: marketData.total3MarketCap,
        btcDominance: marketData.btcDominance,
        ethDominance: marketData.ethDominance,
        fearGreedIndex: marketData.fearGreedIndex,
        averageRsiTop100: marketData.averageRsiTop100,
        altseasonIndex: marketData.altseasonIndex,
      }
    });
    
    console.log('Market data updated successfully');
  } catch (error) {
    console.error('Error updating market data:', error);
    throw error;
  }
}

// Update coin data in the database
export async function updateCoinData(): Promise<void> {
  try {
    console.log('Updating coin data...');
    
    // Fetch top coins
    const coins = await fetchTopCoins(100);
    
    // Update each coin in the database
    for (const coin of coins) {
      await db.coin.upsert({
        where: { symbol: coin.symbol },
        update: {
          name: coin.name,
          currentPrice: coin.currentPrice,
          marketCap: coin.marketCap,
          volume24h: coin.volume24h,
          change24h: coin.change24h,
          rank: coin.rank,
          icon: coin.icon,
        },
        create: {
          symbol: coin.symbol,
          name: coin.name,
          currentPrice: coin.currentPrice,
          marketCap: coin.marketCap,
          volume24h: coin.volume24h,
          change24h: coin.change24h,
          rank: coin.rank,
          icon: coin.icon,
        }
      });
    }
    
    console.log('Coin data updated successfully');
  } catch (error) {
    console.error('Error updating coin data:', error);
    throw error;
  }
}

// Update price history for a coin
export async function updatePriceHistory(coinId: string, coinSymbol: string): Promise<void> {
  try {
    console.log(`Updating price history for ${coinSymbol}...`);
    
    // Fetch price history
    const priceHistory = await fetchPriceHistory(coinId, 30);
    
    // Store in database
    for (const price of priceHistory) {
      await db.priceHistory.upsert({
        where: {
          coinId_timestamp: {
            coinId: coinId,
            timestamp: price.timestamp
          }
        },
        update: {
          open: price.open,
          high: price.high,
          low: price.low,
          close: price.close,
          volume: price.volume,
        },
        create: {
          coinId: coinId,
          timestamp: price.timestamp,
          open: price.open,
          high: price.high,
          low: price.low,
          close: price.close,
          volume: price.volume,
        }
      });
    }
    
    console.log(`Price history for ${coinSymbol} updated successfully`);
  } catch (error) {
    console.error(`Error updating price history for ${coinSymbol}:`, error);
    throw error;
  }
}

// Update technical indicators for a coin
export async function updateTechnicalData(coinId: string): Promise<void> {
  try {
    console.log(`Updating technical data for coin ${coinId}...`);
    
    // Get price history for the coin
    const priceHistory = await db.priceHistory.findMany({
      where: { coinId },
      orderBy: { timestamp: 'asc' },
      take: 200 // Get last 200 data points
    });
    
    if (priceHistory.length < 14) {
      console.log(`Not enough price history for coin ${coinId} to calculate technical indicators`);
      return;
    }
    
    // Extract closing prices
    const closingPrices = priceHistory.map(item => item.close);
    
    // Calculate RSI
    const rsi = calculateRSI(closingPrices);
    
    // Calculate moving averages
    const ma50 = closingPrices.length >= 50 ? 
      closingPrices.slice(0, 50).reduce((sum, price) => sum + price, 0) / 50 : null;
    const ma200 = closingPrices.length >= 200 ? 
      closingPrices.slice(0, 200).reduce((sum, price) => sum + price, 0) / 200 : null;
    
    // Calculate Bollinger Bands (simplified)
    const bbPeriod = 20;
    const bbStdDev = 2;
    let bbUpper = null;
    let bbLower = null;
    
    if (closingPrices.length >= bbPeriod) {
      const recentPrices = closingPrices.slice(0, bbPeriod);
      const sma = recentPrices.reduce((sum, price) => sum + price, 0) / bbPeriod;
      
      // Calculate standard deviation
      const variance = recentPrices.reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) / bbPeriod;
      const stdDev = Math.sqrt(variance);
      
      bbUpper = sma + (stdDev * bbStdDev);
      bbLower = sma - (stdDev * bbStdDev);
    }
    
    // Store technical data
    await db.technicalData.upsert({
      where: {
        coinId_timestamp: {
          coinId: coinId,
          timestamp: new Date()
        }
      },
      update: {
        rsi,
        ma50,
        ma200,
        bollingerUpper: bbUpper,
        bollingerLower: bbLower,
      },
      create: {
        coinId: coinId,
        timestamp: new Date(),
        rsi,
        ma50,
        ma200,
        bollingerUpper: bbUpper,
        bollingerLower: bbLower,
      }
    });
    
    console.log(`Technical data for coin ${coinId} updated successfully`);
  } catch (error) {
    console.error(`Error updating technical data for coin ${coinId}:`, error);
    throw error;
  }
}

// Generate and store trading signals for a coin
export async function generateAndStoreSignals(coinId: string): Promise<void> {
  try {
    console.log(`Generating signals for coin ${coinId}...`);
    
    // Get coin data
    const coin = await db.coin.findUnique({
      where: { id: coinId }
    });
    
    if (!coin) {
      throw new Error(`Coin with ID ${coinId} not found`);
    }
    
    // Get price history
    const priceHistory = await db.priceHistory.findMany({
      where: { coinId },
      orderBy: { timestamp: 'desc' },
      take: 200
    });
    
    // Get latest technical data
    const technicalData = await db.technicalData.findFirst({
      where: { coinId },
      orderBy: { timestamp: 'desc' }
    });
    
    // Generate signals
    const signals = generateSignals(
      {
        id: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        currentPrice: coin.currentPrice || 0,
        marketCap: coin.marketCap || 0,
        volume24h: coin.volume24h || 0,
        change24h: coin.change24h || 0,
        rank: coin.rank || 0
      },
      priceHistory,
      technicalData?.rsi
    );
    
    // Store signals
    for (const signal of signals) {
      await db.signal.create({
        data: {
          coinId,
          type: signal.type,
          strength: signal.strength,
          price: signal.price,
          reason: signal.reason,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Expires in 24 hours
        }
      });
    }
    
    console.log(`Signals for coin ${coinId} generated successfully`);
  } catch (error) {
    console.error(`Error generating signals for coin ${coinId}:`, error);
    throw error;
  }
}

// Update all data (market data, coin data, price history, technical data, and signals)
export async function updateAllData(): Promise<void> {
  try {
    console.log('Starting full data update...');
    
    // Update market data
    await updateMarketData();
    
    // Update coin data
    await updateCoinData();
    
    // Get all coins
    const coins = await db.coin.findMany({
      take: 20 // Limit to top 20 coins for demo purposes
    });
    
    // Update price history, technical data, and signals for each coin
    for (const coin of coins) {
      try {
        await updatePriceHistory(coin.id, coin.symbol);
        await updateTechnicalData(coin.id);
        await generateAndStoreSignals(coin.id);
      } catch (error) {
        console.error(`Error updating data for ${coin.symbol}:`, error);
        // Continue with next coin even if one fails
      }
    }
    
    console.log('Full data update completed successfully');
  } catch (error) {
    console.error('Error during full data update:', error);
    throw error;
  }
}