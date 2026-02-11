import { NextRequest, NextResponse } from 'next/server';
import { updateAllData, updateMarketData, updateCoinData } from '@/lib/services/data-updater';

// POST /api/update-data - Trigger data updates
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    
    let result;
    
    switch (type) {
      case 'market':
        result = await updateMarketData();
        break;
      case 'coins':
        result = await updateCoinData();
        break;
      case 'all':
      default:
        result = await updateAllData();
        break;
    }
    
    return NextResponse.json({ 
      success: true, 
      message: `${type} data updated successfully`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error updating data:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}