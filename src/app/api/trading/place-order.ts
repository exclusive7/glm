import { NextRequest, NextResponse } from 'next/server';
import { tradingService } from '@/lib/services/trading-service';

// POST /api/trading/place-order - Place a new trade
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbol, side, type, quantity, price, timeInForce, userId, strategyId } = body;
    
    // Validate required fields
    if (!symbol || !side || !type || !quantity || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: symbol, side, type, quantity, userId' },
        { status: 400 }
      );
    }
    
    // Place the trade
    const trade = await tradingService.placeTrade({
      symbol,
      side,
      type,
      quantity,
      price,
      timeInForce,
      userId,
      strategyId
    });
    
    return NextResponse.json(trade);
  } catch (error) {
    console.error('Error placing trade:', error);
    return NextResponse.json(
      { error: 'Failed to place trade' },
      { status: 500 }
    );
  }
}