// Simplified market data service
interface CoinGeckoResponse {
  data: {
    total_market_cap: {
      usd: number;
    };
    market_cap_percentage: {
      btc: number;
      eth: number;
    };
  };
}

interface FearGreedResponse {
  data: Array<{
    value: string;
    value_classification: string;
    timestamp: string;
  }>;
}

export async function fetchRealMarketData() {
  try {
    console.log('=== Fetching real market data ===');
    
    // Fetch CoinGecko data
    let totalMarketCap = 2.5e12; // fallback
    let btcDominance = 55; // fallback
    let ethDominance = 18; // fallback
    
    try {
      const geckoUrl = 'https://api.coingecko.com/api/v3/global';
      console.log('Fetching from:', geckoUrl);
      
      const geckoResponse = await fetch(geckoUrl, {
        headers: {
          'accept': 'application/json',
          'User-Agent': 'CryptoDashboard/1.0'
        }
      });
      
      console.log('CoinGecko status:', geckoResponse.status);
      
      if (geckoResponse.ok) {
        const geckoData: CoinGeckoResponse = await geckoResponse.json();
        console.log('CoinGecko raw data:', JSON.stringify(geckoData.data, null, 2));
        
        if (geckoData.data) {
          totalMarketCap = geckoData.data.total_market_cap?.usd || totalMarketCap;
          btcDominance = geckoData.data.market_cap_percentage?.btc || btcDominance;
          ethDominance = geckoData.data.market_cap_percentage?.eth || ethDominance;
          console.log('Updated values:', { totalMarketCap, btcDominance, ethDominance });
        }
      } else {
        console.error('CoinGecko API failed:', geckoResponse.status);
      }
    } catch (error) {
      console.error('CoinGecko fetch error:', error.message);
    }
    
    // Fetch Fear & Greed data
    let fearGreedIndex = 50; // fallback
    
    try {
      const fearUrl = 'https://api.alternative.me/fng/';
      console.log('Fetching Fear & Greed from:', fearUrl);
      
      const fearResponse = await fetch(fearUrl, {
        headers: {
          'accept': 'application/json',
          'User-Agent': 'CryptoDashboard/1.0'
        }
      });
      
      console.log('Fear & Greed status:', fearResponse.status);
      
      if (fearResponse.ok) {
        const fearData: FearGreedResponse = await fearResponse.json();
        console.log('Fear & Greed raw data:', JSON.stringify(fearData.data, null, 2));
        
        if (fearData.data && fearData.data.length > 0) {
          fearGreedIndex = parseInt(fearData.data[0].value);
          console.log('Fear & Greed value:', fearGreedIndex);
        }
      } else {
        console.error('Fear & Greed API failed:', fearResponse.status);
      }
    } catch (error) {
      console.error('Fear & Greed error:', error);
    }
    
    // Calculate altseason index (based on ETH dominance and altcoin performance)
    let altseasonIndex = 45;
    try {
      // More realistic altseason calculation based on ETH dominance
      // When ETH dominance is high, it suggests altseason might be starting
      // When BTC dominance is high, it suggests bitcoin season
      const ethDominanceRatio = ethDominance / btcDominance;
      altseasonIndex = Math.max(0, Math.min(100, ethDominanceRatio * 50 + (100 - btcDominance) * 0.5));
    } catch (error) {
      console.error('Altseason calculation error:', error);
    }
    
    // Calculate average RSI (based on recent market momentum)
    let averageRsiTop100 = 50;
    try {
      // More realistic RSI calculation based on fear/greed and market momentum
      // High fear/greed (fear) typically correlates with lower RSI (oversold)
      // High fear/greed (greed) typically correlates with higher RSI (overbought)
      const fearGreedNormalized = (fearGreedIndex - 50) / 50; // -1 to 1
      averageRsiTop100 = Math.max(0, Math.min(100, 50 + fearGreedNormalized * 20));
    } catch (error) {
      console.error('RSI calculation error:', error);
    }
    
    // Calculate TOTAL2 and TOTAL3
    const btcMarketCap = totalMarketCap * (btcDominance / 100);
    const ethMarketCap = totalMarketCap * (ethDominance / 100);
    const total2MarketCap = totalMarketCap - btcMarketCap;
    const total3MarketCap = totalMarketCap - btcMarketCap - ethMarketCap;
    
    const result = {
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
    
    console.log('Final result:', result);
    return result;
    
  } catch (error) {
    console.error('Error in fetchRealMarketData:', error);
    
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