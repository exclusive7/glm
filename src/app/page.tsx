'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3, 
  Activity,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { MarketOverview } from '@/components/dashboard/market-overview';
import { MarketCapTrends } from '@/components/dashboard/market-cap-trends';
import { MarketIndicators } from '@/components/dashboard/market-indicators';
import { TopCoinsTable } from '@/components/dashboard/top-coins-table';
import { GlobalTradingControl } from '@/components/dashboard/global-trading-control';

interface MarketData {
  totalMarketCap: number;
  total2MarketCap: number;
  total3MarketCap: number;
  btcDominance: number;
  ethDominance: number;
  fearGreedIndex: number;
  averageRsiTop100: number;
  altseasonIndex: number;
}

export default function Dashboard() {
  const router = useRouter();
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [topCoins, setTopCoins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchData = async () => {
    try {
      setRefreshing(true);
      
      // Fetch market data
      const marketResponse = await fetch('/api/market-data');
      const marketDataResult = await marketResponse.json();
      setMarketData(marketDataResult.marketData);
      
      // Fetch coins data separately
      const coinsResponse = await fetch('/api/coins?limit=10');
      const coinsResult = await coinsResponse.json();
      setTopCoins(coinsResult.coins || []);
      
      // Use a simple timestamp instead of locale-specific formatting
      setLastUpdated(new Date().toISOString());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!mounted) return;
    
    fetchData();
    
    // Set up interval to refresh data every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [mounted]);

  const formatCurrency = (value: number | null | undefined): string => {
    if (value === null || value === undefined) return '$0.00';
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatPercent = (value: number | null | undefined): string => {
    if (value === null || value === undefined) return '0.00%';
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getFearGreedLabel = (value: number): { label: string; color: string; description: string } => {
    if (value <= 25) return { 
      label: 'Extreme Fear', 
      color: 'text-red-600',
      description: 'The market as a whole is overbought. Consider taking profits and waiting for a pullback.'
    };
    if (value <= 45) return { 
      label: 'Fear', 
      color: 'text-orange-500',
      description: 'The market as a whole is overbought. Consider taking profits and waiting for a pullback.'
    };
    if (value <= 55) return { 
      label: 'Neutral', 
      color: 'text-yellow-500',
      description: 'The market as a whole is overbought. Consider taking profits and waiting for a pullback.'
    };
    if (value <= 75) return { 
      label: 'Greed', 
      color: 'text-green-500',
      description: 'The market as a whole is overbought. Consider taking profits and waiting for a pullback.'
    };
    return { 
      label: 'Extreme Greed', 
      color: 'text-green-600',
      description: 'The market as a whole is overbought. Consider taking profits and waiting for a pullback.'
    };
  };

  const getAltseasonStatus = (value: number): { label: string; active: boolean; description: string } => {
    if (value > 75) {
      return { 
        label: 'Altcoin Season', 
        active: true,
        description: 'Altcoins are significantly outperforming Bitcoin. This is a great time to diversify into quality altcoins.'
      };
    }
    return { 
      label: 'Bitcoin Season', 
      active: false,
      description: 'Bitcoin is outperforming most altcoins. Consider focusing on BTC and ETH for now.'
    };
  };

  const getRsiStatus = (value: number | undefined): { label: string; color: string } => {
    if (!value) return { label: 'N/A', color: 'text-gray-500' };
    if (value <= 30) return { label: 'Oversold', color: 'text-green-600' };
    if (value <= 70) return { label: 'Neutral', color: 'text-yellow-600' };
    return { label: 'Overbought', color: 'text-red-600' };
  };

  if (!mounted || loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading market data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Crypto Trading Dashboard</h1>
          <p className="text-muted-foreground">
            {mounted && lastUpdated ? `Last updated: ${new Date(lastUpdated).toLocaleTimeString()}` : 'Loading...'}
          </p>
        </div>
        <Button 
          onClick={fetchData} 
          disabled={refreshing}
          variant="outline"
          size="sm"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {marketData && mounted && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push('/market-cap')}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Market Cap</CardTitle>
                <CardDescription className="text-xs">
                  Click for detailed analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(marketData.totalMarketCap)}</div>
                <p className="text-xs text-muted-foreground">
                  All cryptocurrencies
                </p>
              </CardContent>
            </Card>
            
            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push('/fear-greed')}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fear & Greed Index</CardTitle>
                <CardDescription className="text-xs">
                  Click for detailed analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{marketData.fearGreedIndex}</div>
                <div className={`text-sm font-medium ${getFearGreedLabel(marketData.fearGreedIndex).color}`}>
                  {getFearGreedLabel(marketData.fearGreedIndex).label}
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push('/altseason')}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Altseason Status</CardTitle>
                <CardDescription className="text-xs">
                  Click for detailed analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{marketData.altseasonIndex.toFixed(0)}</div>
                <div className={`text-sm font-medium ${getAltseasonStatus(marketData.altseasonIndex).active ? 'text-green-600' : 'text-orange-600'}`}>
                  {getAltseasonStatus(marketData.altseasonIndex).label}
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push('/average-rsi')}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average RSI (Top 100)</CardTitle>
                <CardDescription className="text-xs">
                  Click for detailed analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{marketData.averageRsiTop100?.toFixed(1) || 'N/A'}</div>
                <div className={`text-sm font-medium ${getRsiStatus(marketData.averageRsiTop100).color}`}>
                  {getRsiStatus(marketData.averageRsiTop100).label}
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Market Overview</CardTitle>
                  <CardDescription>
                    Key market metrics and trends
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="marketcap">Market Cap</TabsTrigger>
                      <TabsTrigger value="indicators">Indicators</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="overview" className="space-y-4">
                      <MarketOverview marketData={marketData} />
                    </TabsContent>
                    
                    <TabsContent value="marketcap" className="space-y-4">
                      <MarketCapTrends marketData={marketData} />
                    </TabsContent>
                    
                    <TabsContent value="indicators" className="space-y-4">
                      <MarketIndicators marketData={marketData} />
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Global Auto-Trading Control</CardTitle>
                  <CardDescription>
                    Configure automated trading across multiple cryptocurrencies
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <GlobalTradingControl />
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Top Cryptocurrencies</CardTitle>
                <CardDescription>
                  Real-time market data for top cryptocurrencies by market cap
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TopCoinsTable coins={topCoins} />
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}