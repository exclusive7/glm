import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface KlineData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    // Await params before using them
    const resolvedParams = await params;
    let symbol = resolvedParams.symbol.toUpperCase();
    
    // If symbol doesn't end with USDT, add it
    if (!symbol.endsWith('USDT')) {
      symbol = symbol + 'USDT';
    }
    
    console.log(`Looking for symbol: ${symbol}`);
    
    // Fetch coin data from database
    const coin = await db.coin.findUnique({
      where: { symbol }
    });
    
    if (!coin) {
      return NextResponse.json(
        { error: `Coin not found: ${symbol}` },
        { status: 404 }
      );
    }

    // Fetch candlestick data from Binance
    const klineResponse = await fetch(
      `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=1h&limit=100`
    );
    
    let klines: KlineData[] = [];
    if (klineResponse.ok) {
      const klineData = await klineResponse.json();
      klines = klineData.map((k: any[]) => ({
        timestamp: k[0],
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5])
      }));
    }

    // Fetch signals for this coin
    const signals = await db.signal.findMany({
      where: { coinId: coin.id },
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    // Fetch trades for this coin
    const trades = await db.trade.findMany({
      where: { coinId: coin.id },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    // Fetch strategy config for this coin
    const strategyConfig = await db.coinSetting.findFirst({
      where: { 
        userId: 'default', // In a real app, this would be from auth
        coinId: coin.id 
      }
    });

    return NextResponse.json({
      coin: {
        symbol: coin.symbol,
        baseSymbol: coin.symbol.replace('USDT', ''),
        name: coin.name,
        lastPrice: coin.currentPrice,
        priceChangePercent: coin.change24h,
        volume: coin.volume24h,
        marketCap: coin.marketCap
      },
      klines,
      signals,
      trades,
      strategyConfig: strategyConfig ? {
        autoTrading: strategyConfig.autoTrading,
        allocation: strategyConfig.allocation,
        customParams: strategyConfig.customParams ? JSON.parse(strategyConfig.customParams) : null
      } : null
    });

  } catch (error) {
    console.error('Error fetching coin data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch coin data' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    const resolvedParams = await params;
    const symbol = resolvedParams.symbol.toUpperCase();
    const body = await request.json();
    
    // Find the coin
    const coin = await db.coin.findUnique({
      where: { symbol: symbol.endsWith('USDT') ? symbol : symbol + 'USDT' }
    });
    
    if (!coin) {
      return NextResponse.json(
        { error: `Coin not found: ${symbol}` },
        { status: 404 }
      );
    }

    // Update or create strategy config
    const strategyConfig = await db.coinSetting.upsert({
      where: {
        userId_coinId: {
          userId: 'default', // In a real app, this would be from auth
          coinId: coin.id
        }
      },
      update: {
        autoTrading: body.autoTrading,
        allocation: body.allocation,
        customParams: body.customParams ? JSON.stringify(body.customParams) : null
      },
      create: {
        userId: 'default', // In a real app, this would be from auth
        coinId: coin.id,
        autoTrading: body.autoTrading,
        allocation: body.allocation,
        customParams: body.customParams ? JSON.stringify(body.customParams) : null
      }
    });

    return NextResponse.json({ success: true, strategyConfig });

  } catch (error) {
    console.error('Error updating coin settings:', error);
    return NextResponse.json(
      { error: 'Failed to update coin settings' },
      { status: 500 }
    );
  }
}