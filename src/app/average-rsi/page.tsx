'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity,
  RefreshCw,
  Info,
  BarChart3
} from 'lucide-react';
import { AverageRsiMetrics } from '@/components/average-rsi/average-rsi-metrics';
import { ExtremeRsiCoins } from '@/components/average-rsi/extreme-rsi-coins';
import { RsiClusteringAnalysis } from '@/components/average-rsi/rsi-clustering-analysis';
import { RsiStrategySuggestions } from '@/components/average-rsi/rsi-strategy-suggestions';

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

interface Coin {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  marketCap: number;
  volume24h: number;
  change24h: number;
  rank: number;
  icon?: string;
}

export default function AverageRsiPage() {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [topCoins, setTopCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [timeframe, setTimeframe] = useState('1M');

  const fetchData = async () => {
    try {
      setRefreshing(true);
      const response = await fetch('/api/market-data');
      const data = await response.json();
      
      setMarketData(data.marketData);
      setTopCoins(data.topCoins || []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching market data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const triggerDataUpdate = async () => {
    try {
      setRefreshing(true);
      await fetch('/api/update-data', { method: 'POST' });
      // After updating, fetch the fresh data
      setTimeout(fetchData, 2000);
    } catch (error) {
      console.error('Error triggering data update:', error);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Set up interval to refresh data every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const getRsiStatus = (value: number): { label: string; color: string; description: string } => {
    if (value > 70) {
      return { 
        label: 'Overbought', 
        color: 'text-red-600',
        description: 'The market as a whole is overbought. Consider taking profits and waiting for a pullback.'
      };
    }
    if (value < 30) {
      return { 
        label: 'Oversold', 
        color: 'text-green-600',
        description: 'The market as a whole is oversold. This could be a good buying opportunity for strong projects.'
      };
    }
    return { 
      label: 'Neutral', 
      color: 'text-yellow-600',
      description: 'The market RSI is in neutral territory. Continue with your normal trading strategy.'
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading Average RSI data...</p>
        </div>
      </div>
    );
  }

  const rsiStatus = marketData ? getRsiStatus(marketData.averageRsiTop100) : null;

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Average RSI Analysis</h1>
          <p className="text-muted-foreground">
            {lastUpdated ? `Last updated: ${lastUpdated.toLocaleTimeString()}` : 'Loading...'}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1D">1 Day</SelectItem>
              <SelectItem value="1W">1 Week</SelectItem>
              <SelectItem value="1M">1 Month</SelectItem>
              <SelectItem value="3M">3 Months</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={triggerDataUpdate} 
            disabled={refreshing}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {marketData && rsiStatus && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Average RSI Metrics
              </CardTitle>
              <CardDescription>
                RSI values across different market segments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AverageRsiMetrics 
                averageRsiTop100={marketData.averageRsiTop100}
              />
              <div className="mt-4 p-4 bg-muted/50 rounded-md">
                <h4 className="font-medium mb-2">What this means</h4>
                <p className="text-sm text-muted-foreground">
                  {rsiStatus.description}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Info className="h-5 w-5 mr-2" />
                About RSI
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">What is RSI?</h4>
                <p className="text-sm text-muted-foreground">
                  The Relative Strength Index (RSI) is a momentum oscillator that measures the speed and change of price movements. It ranges from 0 to 100, with values above 70 indicating overbought conditions and values below 30 indicating oversold conditions.
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">How to use Average RSI</h4>
                <p className="text-sm text-muted-foreground">
                  The Average RSI across multiple coins provides a broader view of market momentum than individual coin RSI. It helps identify market-wide overbought or oversold conditions that might not be apparent from looking at individual assets.
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">RSI Interpretation</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• RSI &gt; 70: Generally considered overbought</li>
                  <li>• RSI &lt; 30: Generally considered oversold</li>
                  <li>• RSI = 50: Neutral momentum</li>
                  <li>• Divergence: When price makes new highs but RSI doesn't (bearish) or vice versa (bullish)</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Extreme RSI Coins</CardTitle>
            <CardDescription>
              Coins with extremely high or low RSI values
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ExtremeRsiCoins 
              coins={topCoins}
              averageRsi={marketData?.averageRsiTop100 || 50}
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>RSI Clustering Analysis</CardTitle>
            <CardDescription>
              Distribution of RSI values across the market
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RsiClusteringAnalysis 
              coins={topCoins}
              averageRsi={marketData?.averageRsiTop100 || 50}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>RSI Strategy Suggestions</CardTitle>
          <CardDescription>
            Trading strategies based on current RSI conditions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RsiStrategySuggestions 
            averageRsi={marketData?.averageRsiTop100 || 50}
          />
        </CardContent>
      </Card>
    </div>
  );
}