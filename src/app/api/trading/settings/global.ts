import { NextRequest, NextResponse } from 'next/server';
import { tradingService } from '@/lib/services/trading-service';

// GET /api/trading/settings/global - Get global settings for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }
    
    const settings = await tradingService.getGlobalSettings(userId);
    
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error fetching global settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch global settings' },
      { status: 500 }
    );
  }
}

// PATCH /api/trading/settings/global - Update global settings for a user
export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const body = await request.json();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }
    
    const settings = await tradingService.updateGlobalSettings(userId, body);
    
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error updating global settings:', error);
    return NextResponse.json(
      { error: 'Failed to update global settings' },
      { status: 500 }
    );
  }
}