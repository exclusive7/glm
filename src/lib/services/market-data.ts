import axios from 'axios';

// CoinGecko API for market data
const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3';

// Alternative.me API for Fear & Greed Index
const FEAR_GREED_API = 'https://api.alternative.me/fng/';

// Types for market data
export interface CoinData {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  marketCap: number;
  volume24h: number;
  change24h: number;
  rank: number;
  icon?: string;
}

export interface MarketData {
  totalMarketCap: number;
  total2MarketCap: number;
  total3MarketCap: number;
  btcDominance: number;
  ethDominance: number;
  fearGreedIndex: number;
  averageRsiTop100: number;
  altseasonIndex: number;
}

export interface PriceHistory {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Fetch top cryptocurrencies by market cap
export async function fetchTopCoins(limit: number = 100): Promise<CoinData[]> {
  try {
    // Get top coins from our database first
    const coins = await db.coin.findMany({
      take: limit,
      orderBy: {
        rank: 'asc'
      }
    });
    
    // Get current prices from Binance for each coin
    const symbols = coins.map(coin => coin.symbol);
    const tickers = await binanceClient.getAllTicker24hr();
    
    // Merge the data
    return coins.map(coin => {
      const ticker = tickers.find(t => t.symbol === coin.symbol);
      return {
        id: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        currentPrice: ticker ? parseFloat(ticker.lastPrice) : coin.currentPrice || 0,
        marketCap: coin.marketCap || 0,
        volume24h: ticker ? parseFloat(ticker.volume) : coin.volume24h || 0,
        change24h: ticker ? parseFloat(ticker.priceChangePercent) : coin.change24h || 0,
        rank: coin.rank || 0,
        icon: coin.icon
      };
    });
  } catch (error) {
    console.error('Error fetching top coins:', error);
    throw new Error('Failed to fetch top coins');
  }
}

// Fetch global market data
export async function fetchGlobalMarketData(): Promise<MarketData> {
  try {
    // Fetch global market data from CoinGecko
    const globalResponse = await axios.get(`${COINGECKO_API_BASE}/global`);
    const globalData = globalResponse.data.data;
    
    // Fetch Fear & Greed Index
    const fearGreedResponse = await axios.get(FEAR_GREED_API);
    const fearGreedData = fearGreedResponse.data.data[0];
    
    // Calculate market caps
    const totalMarketCap = globalData.total_market_cap.usd;
    const btcMarketCap = globalData.market_cap_percentage.btc * totalMarketCap / 100;
    const ethMarketCap = globalData.market_cap_percentage.eth * totalMarketCap / 100;
    
    // Calculate altseason index (simplified calculation)
    // In a real implementation, this would involve more complex calculations
    const altseasonIndex = 100 - globalData.market_cap_percentage.btc;
    
    // Mock average RSI (in a real implementation, this would be calculated from technical indicators)
    const averageRsiTop100 = 50 + (Math.random() * 20 - 10); // Random value between 40-60
    
    return {
      totalMarketCap,
      total2MarketCap: totalMarketCap - btcMarketCap,
      total3MarketCap: totalMarketCap - btcMarketCap - ethMarketCap,
      btcDominance: globalData.market_cap_percentage.btc,
      ethDominance: globalData.market_cap_percentage.eth,
      fearGreedIndex: parseInt(fearGreedData.value),
      averageRsiTop100,
      altseasonIndex
    };
  } catch (error) {
    console.error('Error fetching global market data:', error);
    throw new Error('Failed to fetch global market data');
  }
}

// Fetch price history for a coin
export async function fetchPriceHistory(coinId: string, days: number = 30): Promise<PriceHistory[]> {
  try {
    // Get coin from database to get symbol
    const coin = await db.coin.findUnique({
      where: { id: coinId }
    });
    
    if (!coin) {
      throw new Error(`Coin with ID ${coinId} not found`);
    }
    
    // Get klines from Binance
    const klines = await binanceClient.getKlines(coin.symbol, '1d', days);
    
    return klines.map(kline => ({
      timestamp: new Date(kline.closeTime),
      open: parseFloat(kline.open),
      high: parseFloat(kline.high),
      low: parseFloat(kline.low),
      close: parseFloat(kline.close),
      volume: parseFloat(kline.volume)
    }));
  } catch (error) {
    console.error(`Error fetching price history for ${coinId}:`, error);
    throw new Error(`Failed to fetch price history for ${coinId}`);
  }
}

// Calculate technical indicators (simplified versions)
export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50; // Default to neutral if not enough data
  
  let gains = 0;
  let losses = 0;
  
  // Calculate initial average gain and loss
  for (let i = 1; i <= period; i++) {
    const difference = prices[i] - prices[i - 1];
    if (difference >= 0) {
      gains += difference;
    } else {
      losses -= difference;
    }
  }
  
  const avgGain = gains / period;
  const avgLoss = losses / period;
  
  if (avgLoss === 0) return 100; // Perfect upward trend
  
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

// Calculate moving average
export function calculateMA(prices: number[], period: number): number {
  if (prices.length < period) return 0;
  
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i];
  }
  
  return sum / period;
}

// Generate mock trading signals based on technical indicators
export function generateSignals(coin: CoinData, priceHistory: PriceHistory[], rsi?: number) {
  const signals = [];
  const currentPrice = coin.currentPrice;
  const prices = priceHistory.map(item => item.close);
  
  // If RSI is not provided, calculate it
  const currentRSI = rsi || calculateRSI(prices);
  
  // Generate buy signal if RSI is oversold
  if (currentRSI < 30) {
    signals.push({
      type: 'BUY',
      strength: Math.round((30 - currentRSI) * 2), // Stronger signal the more oversold
      price: currentPrice,
      reason: `RSI oversold at ${currentRSI.toFixed(2)}`
    });
  }
  
  // Generate sell signal if RSI is overbought
  if (currentRSI > 70) {
    signals.push({
      type: 'SELL',
      strength: Math.round((currentRSI - 70) * 2), // Stronger signal the more overbought
      price: currentPrice,
      reason: `RSI overbought at ${currentRSI.toFixed(2)}`
    });
  }
  
  // Check for moving average crossover
  if (prices.length >= 50) {
    const ma50 = calculateMA(prices.slice(0, 50), 50);
    const ma200 = prices.length >= 200 ? calculateMA(prices.slice(0, 200), 200) : 0;
    
    if (ma200 > 0) {
      // Golden cross (50-day MA crosses above 200-day MA) - bullish signal
      if (ma50 > ma200 && prices[1] <= ma200) {
        signals.push({
          type: 'BUY',
          strength: 75,
          price: currentPrice,
          reason: 'Golden cross detected (50-day MA crossed above 200-day MA)'
        });
      }
      
      // Death cross (50-day MA crosses below 200-day MA) - bearish signal
      if (ma50 < ma200 && prices[1] >= ma200) {
        signals.push({
          type: 'SELL',
          strength: 75,
          price: currentPrice,
          reason: 'Death cross detected (50-day MA crossed below 200-day MA)'
        });
      }
    }
  }
  
  return signals;
}