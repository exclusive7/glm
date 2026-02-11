import axios from 'axios';

// Binance API base URL
const BINANCE_API_BASE = 'https://api.binance.com/api/v3';

// Types for Binance API responses
export interface Ticker24hr {
  symbol: string;
  priceChange: string;
  priceChangePercent: string;
  weightedAvgPrice: string;
  prevClosePrice: string;
  lastPrice: string;
  lastQty: string;
  bidPrice: string;
  bidQty: string;
  askPrice: string;
  askQty: string;
  openPrice: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  quoteVolume: string;
  openTime: number;
  closeTime: number;
  count: number;
}

export interface Kline {
  openTime: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closeTime: number;
  quoteAssetVolume: string;
  numberOfTrades: number;
  takerBuyBaseAssetVolume: string;
  takerBuyQuoteAssetVolume: string;
  ignore: string;
}

export interface OrderResult {
  symbol: string;
  orderId: string;
  orderListId?: number;
  clientOrderId: string;
  transactTime: number;
  price: string;
  origQty: string;
  executedQty: string;
  cummulativeQuoteQty: string;
  status: string;
  timeInForce: string;
  type: string;
  side: string;
  fills?: any[];
}

// Binance client class for public endpoints (no API key needed)
export class BinanceClient {
  // Get 24hr ticker statistics for a symbol
  async getTicker24hr(symbol: string): Promise<Ticker24hr> {
    try {
      const response = await axios.get(`${BINANCE_API_BASE}/ticker/24hr?symbol=${symbol}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching ticker for ${symbol}:`, error);
      throw error;
    }
  }

  // Get 24hr ticker statistics for all symbols
  async getAllTicker24hr(): Promise<Ticker24hr[]> {
    try {
      const response = await axios.get(`${BINANCE_API_BASE}/ticker/24hr`);
      return response.data;
    } catch (error) {
      console.error('Error fetching all tickers:', error);
      throw error;
    }
  }

  // Get kline/candlestick data for a symbol
  async getKlines(symbol: string, interval: string = '1d', limit: number = 100): Promise<Kline[]> {
    try {
      const response = await axios.get(
        `${BINANCE_API_BASE}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`
      );
      return response.data.map((kline: any[]) => ({
        openTime: kline[0],
        open: kline[1],
        high: kline[2],
        low: kline[3],
        close: kline[4],
        volume: kline[5],
        closeTime: kline[6],
        quoteAssetVolume: kline[7],
        numberOfTrades: kline[8],
        takerBuyBaseAssetVolume: kline[9],
        takerBuyQuoteAssetVolume: kline[10],
        ignore: kline[11],
      }));
    } catch (error) {
      console.error(`Error fetching klines for ${symbol}:`, error);
      throw error;
    }
  }

  // Simulate placing a spot order (paper trading only for now)
  async placeSpotOrder(
    symbol: string,
    side: 'BUY' | 'SELL',
    type: 'MARKET' | 'LIMIT',
    quantity: string,
    price?: string,
    timeInForce: string = 'GTC'
  ): Promise<OrderResult> {
    // For now, we're only doing paper trading
    // In a real implementation, this would call Binance's order endpoint
    const currentPrice = await this.getCurrentPrice(symbol);
    const orderPrice = type === 'MARKET' ? currentPrice : (price || currentPrice);
    
    // Generate a paper order ID
    const paperOrderId = `PAPER-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      symbol,
      orderId: paperOrderId,
      clientOrderId: `PAPER-${side}-${Date.now()}`,
      transactTime: Date.now(),
      price: orderPrice,
      origQty: quantity,
      executedQty: quantity,
      cummulativeQuoteQty: (parseFloat(quantity) * parseFloat(orderPrice)).toString(),
      status: 'FILLED', // Paper orders are always filled immediately
      timeInForce,
      type,
      side,
    };
  }

  // Get current price for a symbol (using 24hr ticker)
  async getCurrentPrice(symbol: string): Promise<number> {
    try {
      const ticker = await this.getTicker24hr(symbol);
      return parseFloat(ticker.lastPrice);
    } catch (error) {
      console.error(`Error getting current price for ${symbol}:`, error);
      return 0;
    }
  }

  // Get exchange info for a symbol
  async getExchangeInfo(symbol?: string): Promise<any> {
    try {
      const url = symbol 
        ? `${BINANCE_API_BASE}/exchangeInfo?symbol=${symbol}`
        : `${BINANCE_API_BASE}/exchangeInfo`;
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching exchange info:', error);
      throw error;
    }
  }
}

// Create a singleton instance
export const binanceClient = new BinanceClient();