import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/market-data - Get current market data
export async function GET() {
  try {
    // Get latest market data
    const marketData = await db.marketData.findFirst({
      orderBy: {
        timestamp: 'desc'
      }
    });

    // Get top coins by market cap
    const topCoins = await db.coin.findMany({
      take: 100,
      orderBy: {
        rank: 'asc'
      }
    });

    return NextResponse.json({
      marketData,
      topCoins
    });
  } catch (error) {
    console.error('Error fetching market data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market data' },
      { status: 500 }
    );
  }
}

// POST /api/market-data - Update market data
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Create new market data entry
    const newMarketData = await db.marketData.create({
      data: {
        totalMarketCap: data.totalMarketCap,
        total2MarketCap: data.total2MarketCap,
        total3MarketCap: data.total3MarketCap,
        btcDominance: data.btcDominance,
        ethDominance: data.ethDominance,
        fearGreedIndex: data.fearGreedIndex,
        averageRsiTop100: data.averageRsiTop100,
        altseasonIndex: data.altseasonIndex,
      }
    });

    return NextResponse.json(newMarketData);
  } catch (error) {
    console.error('Error updating market data:', error);
    return NextResponse.json(
      { error: 'Failed to update market data' },
      { status: 500 }
    );
  }
}