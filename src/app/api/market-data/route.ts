import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { fetchRealMarketData } from '@/lib/services/simplified-market-data';

// GET /api/market-data - Get current market data
export async function GET() {
  try {
    // Always fetch fresh real market data
    const realMarketData = await fetchRealMarketData();
    
    // Get top coins by market cap
    const topCoins = await db.coin.findMany({
      take: 100,
      orderBy: {
        rank: 'asc'
      }
    });

    // Update or create market data entry
    const marketData = await db.marketData.upsert({
      where: { id: 'latest' }, // Use a fixed ID for the latest record
      update: {
        totalMarketCap: realMarketData.totalMarketCap,
        total2MarketCap: realMarketData.total2MarketCap,
        total3MarketCap: realMarketData.total3MarketCap,
        btcDominance: realMarketData.btcDominance,
        ethDominance: realMarketData.ethDominance,
        fearGreedIndex: realMarketData.fearGreedIndex,
        averageRsiTop100: realMarketData.averageRsiTop100,
        altseasonIndex: realMarketData.altseasonIndex,
        timestamp: new Date()
      },
      create: {
        id: 'latest',
        totalMarketCap: realMarketData.totalMarketCap,
        total2MarketCap: realMarketData.total2MarketCap,
        total3MarketCap: realMarketData.total3MarketCap,
        btcDominance: realMarketData.btcDominance,
        ethDominance: realMarketData.ethDominance,
        fearGreedIndex: realMarketData.fearGreedIndex,
        averageRsiTop100: realMarketData.averageRsiTop100,
        altseasonIndex: realMarketData.altseasonIndex,
      }
    });

    return NextResponse.json({
      marketData: {
        ...marketData,
        id: marketData.id, // Keep the ID but ensure fresh data
        timestamp: new Date()
      },
      topCoins,
      realData: true,
      lastUpdated: realMarketData.lastUpdated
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