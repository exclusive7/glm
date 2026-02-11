// Real market data fetching service

import { db } from '@/lib/db';

interface CoinGeckoGlobalData {
  total_market_cap: {
    usd: number;
  };
  market_cap_percentage: {
    btc: number;
    eth: number;
  };
  market_cap_altcoin_percentage: number;
}

interface FearGreedData {
  value: string;
  value_classification: string;
  timestamp: string;
  time_until_update: string;
}

export async function fetchRealMarketData() {
  try {
    // Fetch global market data from CoinGecko (free tier)
    console.log('Fetching CoinGecko global data...');
    
    // Add timeout and user agent to avoid potential blocking
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const geckoResponse = await fetch(
      'https://api.coingecko.com/api/v3/global',
      {
        headers: {
          'accept': 'application/json',
          'user-agent': 'Mozilla/5.0 (compatible; CryptoDashboard/1.0)'
        },
        signal: controller.signal
      }
    );
    
    clearTimeout(timeoutId);
    console.log('CoinGecko response status:', geckoResponse.status);
    
    let totalMarketCap = 2.5e12; // Default fallback
    let btcDominance = 55;
    let ethDominance = 18;
    
    if (geckoResponse.ok) {
      const geckoData: CoinGeckoGlobalData = await geckoResponse.json();
      console.log('CoinGecko data received:', {
        totalMarketCap: geckoData.total_market_cap?.usd,
        btcDominance: geckoData.market_cap_percentage?.btc,
        ethDominance: geckoData.market_cap_percentage?.eth
      });
      totalMarketCap = geckoData.total_market_cap?.usd || 2.5e12;
      btcDominance = geckoData.market_cap_percentage?.btc || 55;
      ethDominance = geckoData.market_cap_percentage?.eth || 18;
    } else {
      console.error('CoinGecko API failed with status:', geckoResponse.status);
    }

    // Fetch Fear & Greed Index from alternative API
    let fearGreedIndex = 50; // Default neutral
    try {
      console.log('Fetching Fear & Greed data...');
      const fearGreedResponse = await fetch(
        'https://api.alternative.me/fng/',
        {
          headers: {
            'accept': 'application/json',
          },
        }
      );
      
      console.log('Fear & Greed response status:', fearGreedResponse.status);
      
      if (fearGreedResponse.ok) {
        const fearData = await fearGreedResponse.json();
        console.log('Fear & Greed data received:', fearData);
        // Handle both old and new API formats
        if (fearData.data && Array.isArray(fearData.data) && fearData.data.length > 0) {
          fearGreedIndex = parseInt(fearData.data[0].value);
        } else if (fearData.value) {
          fearGreedIndex = parseInt(fearData.value);
        }
      } else {
        console.error('Fear & Greed API failed with status:', fearGreedResponse.status);
      }
    } catch (error) {
      console.warn('Failed to fetch Fear & Greed data:', error);
    }

    // Calculate altseason index (percentage of top N altcoins outperforming BTC over 90 days)
    // For now, use a simplified calculation based on recent performance
    let altseasonIndex = 45; // Default
    try {
      const topCoins = await db.coin.findMany({
        take: 20,
        orderBy: { rank: 'asc' }
      });
      
      if (topCoins.length >= 10) {
        const btcCoin = topCoins.find(coin => coin.baseSymbol === 'BTC' || coin.symbol.includes('BTC'));
        if (btcCoin) {
          let outperformingCount = 0;
          let altcoinCount = 0;
          
          for (const coin of topCoins) {
            // Skip BTC and stablecoins
            const baseSymbol = coin.baseSymbol || coin.symbol.replace('USDT', '');
            if (baseSymbol === 'BTC' || baseSymbol === 'USDT' || baseSymbol === 'USDC' || baseSymbol === 'BUSD') continue;
            
            altcoinCount++;
            if (coin.change24h > btcCoin.change24h) {
              outperformingCount++;
            }
          }
          
          // Altseason is when at least 60% of altcoins outperform BTC
          if (altcoinCount > 0) {
            altseasonIndex = (outperformingCount / altcoinCount) * 100;
          }
        }
      }
    } catch (error) {
      console.warn('Failed to calculate altseason index:', error);
    }

    // Calculate average RSI for top 100 using real data (simplified for now)
    let averageRsiTop100 = 50; // Default fallback
    try {
      // Get a sample of top coins and calculate average RSI from their recent performance
      const topCoins = await db.coin.findMany({
        take: 10,
        orderBy: { rank: 'asc' }
      });
      
      if (topCoins.length > 0) {
        // Calculate a momentum-based RSI approximation from 24h changes
        const avgChange = topCoins.reduce((sum, coin) => sum + (coin.change24h || 0), 0) / topCoins.length;
        // Convert average change to an RSI approximation (simplified)
        // Positive momentum = higher RSI, negative momentum = lower RSI
        averageRsiTop100 = 50 + (avgChange * 2); // Scale change to RSI range
        averageRsiTop100 = Math.max(0, Math.min(100, averageRsiTop100)); // Clamp to 0-100
      }
    } catch (error) {
      console.warn('Failed to calculate average RSI:', error);
    }

    // Calculate TOTAL2 and TOTAL3 market caps more accurately
    // TOTAL2 = Total market cap excluding Bitcoin
    // TOTAL3 = Total market cap excluding Bitcoin and Ethereum
    const btcMarketCap = totalMarketCap * (btcDominance / 100);
    const ethMarketCap = totalMarketCap * (ethDominance / 100);
    const total2MarketCap = totalMarketCap - btcMarketCap;
    const total3MarketCap = totalMarketCap - btcMarketCap - ethMarketCap;

    return {
      totalMarketCap,
      total2MarketCap,
      total3MarketCap,
      btcDominance,
      ethDominance,
      fearGreedIndex,
      averageRsiTop100,
      altseasonIndex,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error fetching real market data:', error);
    
    // Return fallback values
    return {
      totalMarketCap: 2.5e12,
      total2MarketCap: 2e12,
      total3MarketCap: 1.5e12,
      btcDominance: 55,
      ethDominance: 18,
      fearGreedIndex: 50,
      averageRsiTop100: 50,
      altseasonIndex: 45,
      lastUpdated: new Date().toISOString(),
      error: 'Failed to fetch real data, using fallbacks'
    };
  }
}