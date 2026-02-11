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
  DollarSign, 
  BarChart3, 
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  PieChart
} from 'lucide-react';
import { MarketCapCharts } from '@/components/market-cap/market-cap-charts';
import { MarketCapTierBreakdown } from '@/components/market-cap/market-cap-tier-breakdown';
import { SignalAggregation } from '@/components/market-cap/signal-aggregation';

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

export default function MarketCapPage() {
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

  const formatCurrency = (value: number): string => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatPercent = (value: number): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading market cap data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Market Capitalization Analysis</h1>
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
              <SelectItem value="1Y">1 Year</SelectItem>
              <SelectItem value="ALL">All Time</SelectItem>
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

      {marketData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Market Cap</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(marketData.totalMarketCap)}</div>
              <p className="text-xs text-muted-foreground">
                All cryptocurrencies
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Altcoin Market Cap</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(marketData.total2MarketCap)}</div>
              <p className="text-xs text-muted-foreground">
                Excluding Bitcoin
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Altcoin ex-ETH Cap</CardTitle>
              <PieChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(marketData.total3MarketCap)}</div>
              <p className="text-xs text-muted-foreground">
                Excluding BTC and ETH
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Market Cap Distribution</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>BTC</span>
                  <span>{marketData.btcDominance.toFixed(1)}%</span>
                </div>
                <Progress value={marketData.btcDominance} className="h-1" />
                
                <div className="flex justify-between text-xs">
                  <span>ETH</span>
                  <span>{marketData.ethDominance.toFixed(1)}%</span>
                </div>
                <Progress value={marketData.ethDominance} className="h-1" />
                
                <div className="flex justify-between text-xs">
                  <span>Others</span>
                  <span>{(100 - marketData.btcDominance - marketData.ethDominance).toFixed(1)}%</span>
                </div>
                <Progress value={100 - marketData.btcDominance - marketData.ethDominance} className="h-1" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Market Cap Trends</CardTitle>
              <CardDescription>
                Historical market capitalization trends and analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MarketCapCharts 
                marketData={marketData} 
                timeframe={timeframe}
              />
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Market Interpretation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {marketData && (
                <>
                  <div className="space-y-2">
                    <h4 className="font-medium">Capital Flow Analysis</h4>
                    <p className="text-sm text-muted-foreground">
                      {marketData.total2MarketCap > marketData.totalMarketCap * 0.5
                        ? "Altcoins represent more than 50% of the total market cap, indicating strong altcoin performance and potential altseason."
                        : "Bitcoin represents a significant portion of the total market cap, indicating strong BTC dominance and potential Bitcoin season."
                      }
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Dominance Trends</h4>
                    <p className="text-sm text-muted-foreground">
                      {marketData.btcDominance > 60
                        ? "High BTC dominance suggests investors are moving into Bitcoin for safety (risk-off mode)."
                        : "Declining BTC dominance signals money moving into altcoins (risk-on behavior)."
                      }
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Market Phase</h4>
                    <p className="text-sm text-muted-foreground">
                      {marketData.altseasonIndex > 75
                        ? "Altcoin season is active, with altcoins outperforming Bitcoin. Consider increasing exposure to quality altcoins."
                        : "Bitcoin season is active, with Bitcoin outperforming most altcoins. Consider focusing on BTC and ETH."
                      }
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Market Cap Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {marketData && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Bitcoin</span>
                    <div className="flex items-center space-x-2">
                      <Progress value={marketData.btcDominance} className="w-16 h-2" />
                      <span className="text-sm font-medium">{marketData.btcDominance.toFixed(1)}%</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Ethereum</span>
                    <div className="flex items-center space-x-2">
                      <Progress value={marketData.ethDominance} className="w-16 h-2" />
                      <span className="text-sm font-medium">{marketData.ethDominance.toFixed(1)}%</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Other Altcoins</span>
                    <div className="flex items-center space-x-2">
                      <Progress value={100 - marketData.btcDominance - marketData.ethDominance} className="w-16 h-2" />
                      <span className="text-sm font-medium">
                        {(100 - marketData.btcDominance - marketData.ethDominance).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Market Cap Tier Breakdown</CardTitle>
            <CardDescription>
              Distribution of market cap across different tiers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MarketCapTierBreakdown coins={topCoins} totalMarketCap={marketData.totalMarketCap} />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Signal Aggregation by Tier</CardTitle>
            <CardDescription>
              Trading signals aggregated by market cap tier
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignalAggregation coins={topCoins} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}