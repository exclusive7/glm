// Real RSI calculation service

import { db } from '@/lib/db';
import { binanceClient } from '@/lib/binance-client';

interface RsiData {
  symbol: string;
  rsi: number;
  timestamp: Date;
}

// Calculate RSI using standard 14-period formula
function calculateRSI(prices: number[]): number {
  if (prices.length < 14) return 50; // Default neutral
  
  let gains = 0;
  let losses = 0;
  
  for (let i = 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }
  
  const avgGain = gains / (prices.length - 1);
  const avgLoss = losses / (prices.length - 1);
  const rs = avgGain !== 0 ? avgGain / avgLoss : 0;
  
  const rsi = 100 - (100 / (1 + rs));
  return Math.round(rsi * 100) / 100;
}

export async function calculateAverageRSI(topN: number = 100): Promise<number> {
  try {
    // Get top N coins by market cap
    const topCoins = await db.coin.findMany({
      take: topN,
      orderBy: {
        rank: 'asc'
      }
    });
    
    if (topCoins.length === 0) return 50;
    
    let totalRSI = 0;
    let validRSICount = 0;
    
    // Fetch RSI data for each coin
    for (const coin of topCoins) {
      try {
        // Get klines for RSI calculation (need closing prices)
        const klineResponse = await fetch(
          `https://api.binance.com/api/v3/klines?symbol=${coin.symbol}&interval=1d&limit=14`
        );
        
        if (klineResponse.ok) {
          const klineData = await klineResponse.json();
          const closingPrices = klineData.map((k: any[]) => parseFloat(k[4])); // Close price
          
          if (closingPrices.length >= 14) {
            const rsi = calculateRSI(closingPrices);
            totalRSI += rsi;
            validRSICount++;
          }
        }
      } catch (error) {
        console.warn(`Failed to fetch RSI data for ${coin.symbol}:`, error);
      }
    }
    
    // Return average RSI, fallback to 50 if no valid data
    return validRSICount > 0 ? totalRSI / validRSICount : 50;
  } catch (error) {
    console.error('Error calculating average RSI:', error);
    return 50; // Fallback
  }
}

export async function getCoinRSI(symbol: string): Promise<number | null> {
  try {
    const klineResponse = await fetch(
      `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=1d&limit=14`
    );
    
    if (klineResponse.ok) {
      const klineData = await klineResponse.json();
      const closingPrices = klineData.map((k: any[]) => parseFloat(k[4]));
      
      if (closingPrices.length >= 14) {
        return calculateRSI(closingPrices);
      }
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching RSI for ${symbol}:`, error);
    return null;
  }
}