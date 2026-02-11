import { db } from '@/lib/db';
import { binanceClient } from '@/lib/binance-client';

// Types for trading
export interface TradeRequest {
  symbol: string;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT';
  quantity: string;
  price?: string;
  timeInForce?: string;
  userId: string;
  strategyId?: string;
}

export interface Position {
  id: string;
  userId: string;
  coinId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  isPaper: boolean;
  openedAt: Date;
  updatedAt: Date;
}

export interface GlobalSettings {
  id: string;
  userId: string;
  paperTrading: boolean;
  tradeTopNEnabled: boolean;
  tradeTopN: number;
  defaultAllocation: number;
  createdAt: Date;
  updatedAt: Date;
}

// Trading service class
export class TradingService {
  // Place a trade (paper trading only for now)
  async placeTrade(request: TradeRequest): Promise<any> {
    try {
      // Get current price from Binance
      const currentPrice = await binanceClient.getCurrentPrice(request.symbol);
      
      // Place the order (simulated)
      const orderResult = await binanceClient.placeSpotOrder(
        request.symbol,
        request.side,
        request.type,
        request.quantity,
        request.price,
        request.timeInForce
      );
      
      // Save trade to database
      const trade = await db.trade.create({
        data: {
          userId: request.userId,
          coinId: request.symbol, // Using symbol as coinId for now
          strategyId: request.strategyId,
          type: request.side,
          quantity: parseFloat(request.quantity),
          price: parseFloat(orderResult.price),
          total: parseFloat(request.quantity) * parseFloat(orderResult.price),
          status: 'EXECUTED',
          isPaperTrade: true,
          executedAt: new Date(),
        }
      });
      
      // Update or create position
      await this.updatePosition(
        request.userId,
        request.symbol,
        request.side,
        parseFloat(request.quantity),
        parseFloat(orderResult.price)
      );
      
      return trade;
    } catch (error) {
      console.error('Error placing trade:', error);
      throw error;
    }
  }

  // Update or create a position
  async updatePosition(
    userId: string,
    symbol: string,
    side: 'BUY' | 'SELL',
    quantity: number,
    price: number
  ): Promise<Position> {
    try {
      // Check if position already exists
      const existingPosition = await db.position.findFirst({
        where: {
          userId,
          symbol,
        }
      });
      
      const currentPrice = await binanceClient.getCurrentPrice(symbol);
      const currentPnl = side === 'BUY' 
        ? (currentPrice - price) * quantity 
        : (price - currentPrice) * quantity;
      
      const currentPnlPercent = (currentPnl / (price * quantity)) * 100;
      
      if (existingPosition) {
        // Update existing position
        return await db.position.update({
          where: { id: existingPosition.id },
          data: {
            currentPrice,
            pnl: existingPosition.pnl + currentPnl,
            pnlPercent: existingPosition.pnlPercent + currentPnlPercent,
            updatedAt: new Date()
          }
        });
      } else {
        // Create new position
        return await db.position.create({
          data: {
            userId,
            symbol,
            side,
            quantity,
            entryPrice: price,
            currentPrice,
            pnl: currentPnl,
            pnlPercent: currentPnlPercent,
            isPaper: true,
            openedAt: new Date(),
            updatedAt: new Date()
          }
        });
      }
    } catch (error) {
      console.error('Error updating position:', error);
      throw error;
    }
  }

  // Get all positions for a user
  async getPositions(userId: string): Promise<Position[]> {
    try {
      return await db.position.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' }
      });
    } catch (error) {
      console.error('Error fetching positions:', error);
      throw error;
    }
  }

  // Get all trades for a user
  async getTrades(userId: string, limit: number = 50): Promise<any[]> {
    try {
      return await db.trade.findMany({
        where: { userId },
        take: limit,
        orderBy: { executedAt: 'desc' },
        include: {
          coin: {
            select: {
              id: true,
              symbol: true,
              name: true
            }
          }
        }
      });
    } catch (error) {
      console.error('Error fetching trades:', error);
      throw error;
    }
  }

  // Get global settings for a user
  async getGlobalSettings(userId: string): Promise<GlobalSettings | null> {
    try {
      return await db.globalSettings.findFirst({
        where: { userId }
      });
    } catch (error) {
      console.error('Error fetching global settings:', error);
      throw error;
    }
  }

  // Update global settings for a user
  async updateGlobalSettings(
    userId: string,
    settings: Partial<GlobalSettings>
  ): Promise<GlobalSettings> {
    try {
      // Check if settings already exist
      const existingSettings = await this.getGlobalSettings(userId);
      
      if (existingSettings) {
        // Update existing settings
        return await db.globalSettings.update({
          where: { id: existingSettings.id },
          data: {
            ...settings,
            updatedAt: new Date()
          }
        });
      } else {
        // Create new settings
        return await db.globalSettings.create({
          data: {
            userId,
            paperTrading: settings.paperTrading ?? true,
            tradeTopNEnabled: settings.tradeTopNEnabled ?? false,
            tradeTopN: settings.tradeTopN ?? 20,
            defaultAllocation: settings.defaultAllocation ?? 1000,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        });
      }
    } catch (error) {
      console.error('Error updating global settings:', error);
      throw error;
    }
  }

  // Execute trade top N strategy
  async executeTradeTopN(userId: string): Promise<void> {
    try {
      const settings = await this.getGlobalSettings(userId);
      
      if (!settings || !settings.tradeTopNEnabled) {
        return; // Not enabled
      }
      
      // Get top N coins
      const topCoins = await db.coin.findMany({
        take: settings.tradeTopN,
        orderBy: { rank: 'asc' }
      });
      
      // Calculate allocation per coin
      const allocationPerCoin = settings.defaultAllocation / settings.tradeTopN;
      
      // Place trades for each coin
      for (const coin of topCoins) {
        try {
          // Check if we already have a position for this coin
          const existingPosition = await db.position.findFirst({
            where: {
              userId,
              symbol: coin.symbol
            }
          });
          
          // Get current price
          const currentPrice = await binanceClient.getCurrentPrice(coin.symbol);
          
          // Determine if we should buy or sell
          // For simplicity, we'll just buy if no position exists
          if (!existingPosition) {
            await this.placeTrade({
              symbol: coin.symbol,
              side: 'BUY',
              type: 'MARKET',
              quantity: (allocationPerCoin / currentPrice).toString(),
              userId
            });
          }
        } catch (error) {
          console.error(`Error executing trade for ${coin.symbol}:`, error);
          // Continue with next coin
        }
      }
    } catch (error) {
      console.error('Error executing trade top N:', error);
      throw error;
    }
  }
}

// Create a singleton instance
export const tradingService = new TradingService();