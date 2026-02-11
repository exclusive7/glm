import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const dateRange = searchParams.get('dateRange') || '7d';
    const status = searchParams.get('status');

    // Build base query
    let whereClause: any = {};
    
    if (symbol) {
      whereClause.coin = {
        symbol: symbol.endsWith('USDT') ? symbol : symbol + 'USDT'
      };
    }
    
    if (status && status !== 'all') {
      whereClause.status = status;
    }
    
    // Add date filtering
    if (dateRange && dateRange !== 'all') {
      const now = new Date();
      const cutoffDate = new Date();
      
      switch (dateRange) {
        case '24h':
          cutoffDate.setHours(now.getHours() - 24);
          break;
        case '7d':
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          cutoffDate.setDate(now.getDate() - 30);
          break;
        case '90d':
          cutoffDate.setDate(now.getDate() - 90);
          break;
      }
      
      whereClause.createdAt = {
        gte: cutoffDate
      };
    }
    
    // Query trades from database with coin relation
    const trades = await db.trade.findMany({
      where: whereClause,
      include: {
        coin: {
          select: {
            symbol: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 100
    });

    // Calculate stats
    const totalTrades = trades.length;
    const winningTrades = trades.filter(trade => 
      trade.status === 'CLOSED' && trade.pnl && trade.pnl > 0
    ).length;
    const totalPnL = trades
      .filter(trade => trade.status === 'CLOSED' && trade.pnl !== undefined)
      .reduce((sum, trade) => sum + trade.pnl, 0);
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

    return NextResponse.json({
      trades,
      total: totalTrades,
      stats: {
        totalTrades,
        winningTrades,
        totalPnL,
        winRate
      },
      filters: {
        symbol,
        dateRange,
        status
      }
    });

  } catch (error) {
    console.error('Error fetching trades:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trades data' },
      { status: 500 }
    );
  }
}