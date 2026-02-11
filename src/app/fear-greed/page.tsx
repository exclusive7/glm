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
  AlertTriangle,
  Info
} from 'lucide-react';
import { FearGreedGauge } from '@/components/fear-greed/fear-greed-gauge';
import { FearGreedChart } from '@/components/fear-greed/fear-greed-chart';
import { SentimentImpactTable } from '@/components/fear-greed/sentiment-impact-table';
import { SignalConfidenceModifier } from '@/components/fear-greed/signal-confidence-modifier';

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

export default function FearGreedPage() {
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

  const getFearGreedLabel = (value: number): { label: string; color: string; description: string } => {
    if (value <= 25) return { 
      label: 'Extreme Fear', 
      color: 'text-red-600',
      description: 'Investors are very worried. Extreme fear can signal potential buying opportunities as markets may be oversold.'
    };
    if (value <= 45) return { 
      label: 'Fear', 
      color: 'text-orange-500',
      description: 'Investors are worried. Fear suggests markets may be undervalued but could still decline further.'
    };
    if (value <= 55) return { 
      label: 'Neutral', 
      color: 'text-yellow-500',
      description: 'Balanced sentiment. Markets are neither overly optimistic nor pessimistic.'
    };
    if (value <= 75) return { 
      label: 'Greed', 
      color: 'text-green-500',
      description: 'Investors are optimistic. Greed suggests markets may be overvalued and due for a correction.'
    };
    return { 
      label: 'Extreme Greed', 
      color: 'text-green-600',
      description: 'Investors are very optimistic. Extreme greed often precedes market corrections as assets become overbought.'
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading Fear & Greed data...</p>
        </div>
      </div>
    );
  }

  const fearGreedData = marketData ? getFearGreedLabel(marketData.fearGreedIndex) : null;

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fear & Greed Index</h1>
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
              <SelectItem value="7D">7 Days</SelectItem>
              <SelectItem value="1M">1 Month</SelectItem>
              <SelectItem value="3M">3 Months</SelectItem>
              <SelectItem value="1Y">1 Year</SelectItem>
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

      {marketData && fearGreedData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Current Sentiment
              </CardTitle>
              <CardDescription>
                The Fear & Greed Index measures market sentiment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FearGreedGauge 
                value={marketData.fearGreedIndex}
                label={fearGreedData.label}
                color={fearGreedData.color}
              />
              <div className="mt-4 p-4 bg-muted/50 rounded-md">
                <h4 className="font-medium mb-2">What this means</h4>
                <p className="text-sm text-muted-foreground">
                  {fearGreedData.description}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Info className="h-5 w-5 mr-2" />
                About the Index
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">What is the Fear & Greed Index?</h4>
                <p className="text-sm text-muted-foreground">
                  The Fear & Greed Index is a sentiment indicator that gauges the current emotional state of the cryptocurrency market. It ranges from 0 to 100, where lower values indicate fear and higher values indicate greed.
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">How it works</h4>
                <p className="text-sm text-muted-foreground">
                  The index is calculated using multiple factors including volatility, market momentum, social media sentiment, and other market indicators. It provides a single number that represents the overall market sentiment.
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">How to use it</h4>
                <p className="text-sm text-muted-foreground">
                  Extreme fear can be a buying opportunity as markets may be oversold, while extreme greed can be a signal to take profits as markets may be overbought. However, it should be used in conjunction with other analysis tools.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Fear & Greed Historical Chart</CardTitle>
          <CardDescription>
            Historical Fear & Greed Index values over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FearGreedChart 
            currentValue={marketData?.fearGreedIndex || 0}
            timeframe={timeframe}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sentiment Impact on Coins</CardTitle>
            <CardDescription>
              Coins most impacted by the current sentiment level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SentimentImpactTable 
              coins={topCoins}
              fearGreedIndex={marketData?.fearGreedIndex || 0}
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Signal Confidence Modifier</CardTitle>
            <CardDescription>
              How current sentiment affects trading signals
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignalConfidenceModifier 
              fearGreedIndex={marketData?.fearGreedIndex || 0}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Important Disclaimer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              The Fear & Greed Index is a sentiment indicator and should not be used as the sole basis for investment decisions. It is a contrarian indicator that suggests potential market turning points, but these are not guaranteed.
            </p>
            <p>
              Cryptocurrency markets are highly volatile and can be influenced by many factors beyond sentiment. Always conduct your own research and consider your risk tolerance before making investment decisions.
            </p>
            <p>
              Past performance is not indicative of future results. The Fear & Greed Index is provided for informational purposes only and does not constitute investment advice.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}