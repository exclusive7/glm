import { NextRequest, NextResponse } from 'next/server';

// Mock global settings for demonstration
let mockGlobalSettings = {
  paperTrading: true,
  tradeTopNEnabled: false,
  tradeTopN: 10,
  defaultAllocation: 1000,
  maxOpenPositions: 5,
  riskPerTrade: 2
};

export async function GET() {
  try {
    return NextResponse.json({ settings: mockGlobalSettings });
  } catch (error) {
    console.error('Error fetching global settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch global settings' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const updates = await request.json();

    // Validate updates
    if (!updates || typeof updates !== 'object') {
      return NextResponse.json(
        { error: 'Invalid settings data' },
        { status: 400 }
      );
    }

    // Update settings (in a real app, this would be saved to a database)
    mockGlobalSettings = { ...mockGlobalSettings, ...updates };

    return NextResponse.json({ 
      message: 'Global settings saved successfully',
      settings: mockGlobalSettings 
    });
  } catch (error) {
    console.error('Error saving global settings:', error);
    return NextResponse.json(
      { error: 'Failed to save global settings' },
      { status: 500 }
    );
  }
}