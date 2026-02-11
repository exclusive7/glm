import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  try {
    const symbol = params.symbol.toUpperCase();
    
    // Get strategy config from database
    const config = await db.coinSetting.findFirst({
      where: { 
        coinId: symbol,
        userId: 'default' // In a real app, this would be from auth
      }
    });

    if (!config) {
      // Return default config if none exists
      return NextResponse.json({
        config: {
          autoTrading: false,
          allocation: 1000,
          stopLoss: 5,
          takeProfit: 10,
          rsiOversold: 30,
          rsiOverbought: 70
        }
      });
    }

    return NextResponse.json({ config });
  } catch (error) {
    console.error('Error fetching coin settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch coin settings' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  try {
    const symbol = params.symbol.toUpperCase();
    const body = await request.json();
    const { config } = body;
    
    // Validate config
    if (!config || typeof config !== 'object') {
      return NextResponse.json(
        { error: 'Invalid config data' },
        { status: 400 }
      );
    }
    
    // Store or update config in database
    const existingConfig = await db.coinSetting.findFirst({
      where: { 
        coinId: symbol,
        userId: 'default'
      }
    });
    
    if (existingConfig) {
      // Update existing config
      await db.coinSetting.update({
        where: { 
          coinId: symbol,
          userId: 'default'
        },
        data: {
          autoTrading: config.autoTrading,
          allocation: config.allocation,
          stopLoss: config.stopLoss,
          takeProfit: config.takeProfit,
          rsiOversold: config.rsiOversold,
          rsiOverbought: config.rsiOverbought
        }
      });
    } else {
      // Create new config
      await db.coinSetting.create({
        data: {
          coinId: symbol,
          userId: 'default',
          autoTrading: config.autoTrading,
          allocation: config.allocation,
          stopLoss: config.stopLoss,
          takeProfit: config.takeProfit,
          rsiOversold: config.rsiVersold,
          rsiOverbought: config.rsiOverbought
        }
      });
    }
    
    return NextResponse.json({ 
      message: 'Settings saved successfully',
      config
    });
  } catch (error) {
    console.error('Error saving settings:', error);
    return NextResponse.json(
      { error: 'Failed to save settings' },
      { status: 500 }
    );
  }
}