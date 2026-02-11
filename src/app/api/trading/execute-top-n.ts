import { NextRequest, NextResponse } from 'next/server';
import { tradingService } from '@/lib/services/trading-service';

// POST /api/trading/execute-top-n - Execute trade top N strategy
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }
    
    await tradingService.executeTradeTopN(userId);
    
    return NextResponse.json({ success: true, message: 'Trade top N strategy executed' });
  } catch (error) {
    console.error('Error executing trade top N:', error);
    return NextResponse.json(
      { error: 'Failed to execute trade top N' },
      { status: 500 }
    );
  }
}