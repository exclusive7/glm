'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface AltseasonData {
  altseasonIndex: number;
  isActive: boolean;
  description: string;
  topPerformers: Array<{
    symbol: string;
    name: string;
    performance: number;
  }>;
}

export default function AltseasonPage() {
  const [altseasonData, setAltseasonData] = useState<AltseasonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchAltseasonData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/market-data');
      const data = await response.json();
      
      if (data.marketData) {
        const altseasonIndex = data.marketData.altseasonIndex || 0;
        const isActive = altseasonIndex > 75;
        
        // Calculate top performers (simplified)
        const topPerformers = data.topCoins?.slice(0, 10).map((coin, index) => ({
          symbol: coin.baseSymbol,
          name: coin.name,
          performance: coin.change24h || 0
        })).filter(coin => coin.performance > 0).sort((a, b) => b.performance - a.performance).slice(0, 5);
        
        setAltseasonData({
          altseasonIndex,
          isActive,
          description: isActive 
            ? 'Altcoins are significantly outperforming Bitcoin. This is a great time to diversify into quality altcoins.'
            : 'Bitcoin is outperforming most altcoins. Consider focusing on BTC and ETH for now.',
          topPerformers
        });
      }
    } catch (error) {
      console.error('Error fetching altseason data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!mounted) return;
    fetchAltseasonData();
  }, [mounted]);

  const formatPercent = (value: number): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading altseason data...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading altseason data...</p>
        </div>
      </div>
    );
  }

  if (!altseasonData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Altseason Data Unavailable</h2>
          <p className="text-muted-foreground">
            Unable to load altseason analysis.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Altcoin Season Analysis</h1>
          <p className="text-muted-foreground">
            Track when altcoins are outperforming Bitcoin
          </p>
        </div>
        <button 
          onClick={fetchAltseasonData} 
          disabled={refreshing}
          className="px-4 py-2 border border rounded-md hover:bg-accent transition-colors"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Altseason Status</CardTitle>
            <CardDescription>
              Current market phase analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-6xl font-bold mb-4">
                  {altseasonData.altseasonIndex.toFixed(0)}
                </div>
                <Badge 
                  variant={altseasonData.isActive ? "default" : "secondary"}
                  className="text-lg px-4 py-2"
                >
                  {altseasonData.isActive ? 'Altcoin Season Active' : 'Bitcoin Season Active'}
                </Badge>
              </div>
              
              <div className="text-center">
                <h3 className="text-lg font-medium mb-2">What This Means</h3>
                <p className="text-muted-foreground">
                  {altseasonData.description}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center p-4 border rounded">
                  <h4 className="font-medium mb-2">During Altseason</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Focus on quality altcoins</li>
                    <li>• Diversify across sectors</li>
                    <li>• Consider smaller cap coins</li>
                    <li>• Manage risk carefully</li>
                  </ul>
                </div>
                <div className="text-center p-4 border rounded">
                  <h4 className="font-medium mb-2">During Bitcoin Season</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Focus on BTC and ETH</li>
                    <li>• Reduce altcoin exposure</li>
                    <li>• Wait for clear signals</li>
                    <li>• Preserve capital</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Strategy Guidance</CardTitle>
            <CardDescription>
              Trading recommendations based on current phase
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Current Phase</h4>
                <Badge variant={altseasonData.isActive ? "default" : "secondary"}>
                  {altseasonData.isActive ? 'Altcoin Season' : 'Bitcoin Season'}
                </Badge>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Recommended Approach</h4>
                <div className="text-sm text-muted-foreground space-y-2">
                  {altseasonData.isActive ? (
                    <>
                      <p>• Increase altcoin allocation to 60-70%</p>
                      <p>• Target mid-cap coins with strong fundamentals</p>
                      <p>• Use momentum-based strategies</p>
                      <p>• Set tighter stop-losses due to volatility</p>
                    </>
                  ) : (
                    <>
                      <p>• Focus on BTC and ETH (70-80% allocation)</p>
                      <p>• Reduce altcoin exposure to 20-30%</p>
                      <p>• Use trend-following strategies</p>
                      <p>• Maintain larger position sizes</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {altseasonData.topPerformers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Altcoin Performers</CardTitle>
            <CardDescription>
              Best performing altcoins in current market
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {altseasonData.topPerformers.map((coin, index) => (
                <div key={coin.symbol} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center space-x-3">
                    <div>
                      <div className="font-medium">{coin.name}</div>
                      <div className="text-sm text-muted-foreground">{coin.symbol}</div>
                    </div>
                    <Badge variant="outline">
                      #{index + 1}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1">
                      {coin.performance >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                      <span className={coin.performance >= 0 ? 'text-green-500' : 'text-red-500'}>
                        {formatPercent(coin.performance)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}