import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/signals - Get trading signals
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const coinId = searchParams.get('coinId');
    const limit = parseInt(searchParams.get('limit') || '50');
    
    if (coinId) {
      // Get signals for a specific coin
      const signals = await db.signal.findMany({
        where: { coinId },
        orderBy: { createdAt: 'desc' },
        take: limit
      });
      
      return NextResponse.json(signals);
    } else {
      // Get all signals with pagination
      const signals = await db.signal.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          coin: {
            select: {
              id: true,
              symbol: true,
              name: true
            }
          }
        }
      });
      
      return NextResponse.json(signals);
    }
  } catch (error) {
    console.error('Error fetching signals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch signals' },
      { status: 500 }
    );
  }
}

// POST /api/signals - Create a new signal
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Create new signal
    const newSignal = await db.signal.create({
      data: {
        coinId: data.coinId,
        type: data.type,
        strength: data.strength,
        price: data.price,
        reason: data.reason,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      },
      include: {
        coin: {
          select: {
            id: true,
            symbol: true,
            name: true
          }
        }
      }
    });
    
    return NextResponse.json(newSignal);
  } catch (error) {
    console.error('Error creating signal:', error);
    return NextResponse.json(
      { error: 'Failed to create signal' },
      { status: 500 }
    );
  }
}