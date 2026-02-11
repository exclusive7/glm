'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, RefreshCw, Settings, Play, Pause } from 'lucide-react';
import { PriceChart } from '@/components/coin/price-chart';

interface CoinData {
  symbol: string;
  baseSymbol: string;
  name: string;
  lastPrice: number;
  priceChangePercent: number;
  volume: number;
  marketCap?: number;
}

interface KlineData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface Signal {
  id: string;
  type: 'BUY' | 'SELL';
  strength: number;
  price: number;
  reason?: string;
  createdAt: string;
}

interface Trade {
  id: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  total: number;
  status: string;
  createdAt: string;
  executedAt?: string;
  closedAt?: string;
}

interface StrategyConfig {
  autoTrading: boolean;
  allocation: number;
  customParams?: any;
}

export default function CoinDetailPage() {
  const params = useParams();
  const router = useRouter();
  const symbol = params.symbol as string;

  const [coinData, setCoinData] = useState<CoinData | null>(null);
  const [klines, setKlines] = useState<KlineData[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [strategyConfig, setStrategyConfig] = useState<StrategyConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchCoinData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/coins/${symbol}`);
      const data = await response.json();
      
      if (data.error) {
        console.error(data.error);
        router.push('/coins');
        return;
      }

      setCoinData(data.coin);
      setKlines(data.klines || []);
      setSignals(data.signals || []);
      setTrades(data.trades || []);
      setStrategyConfig(data.strategyConfig);
    } catch (error) {
      console.error('Error fetching coin data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!mounted || !symbol) return;
    fetchCoinData();
  }, [mounted, symbol]);

  const formatCurrency = (value: number | null | undefined): string => {
    if (value === null || value === undefined || isNaN(value)) return '$0.00';
    
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatPercent = (value: number | null | undefined): string => {
    if (value === null || value === undefined || isNaN(value)) return '0.00%';
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const toggleAutoTrading = async () => {
    if (!coinData) return;
    
    try {
      const newConfig = {
        ...strategyConfig,
        autoTrading: !strategyConfig?.autoTrading
      };
      
      const response = await fetch(`/api/coins/${symbol}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newConfig),
      });
      
      if (response.ok) {
        setStrategyConfig(newConfig);
      }
    } catch (error) {
      console.error('Error updating strategy:', error);
    }
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading coin data...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading {symbol?.toUpperCase()} data...</p>
        </div>
      </div>
    );
  }

  if (!coinData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Coin Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The cryptocurrency {symbol?.toUpperCase()} was not found.
          </p>
          <Button onClick={() => router.push('/coins')}>
            Back to Coins
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {coinData.name} ({coinData.baseSymbol})
          </h1>
          <p className="text-muted-foreground">
            Real-time trading data and analysis
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            onClick={fetchCoinData} 
            disabled={refreshing}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            onClick={() => router.push('/coins')}
            variant="outline"
            size="sm"
          >
            Back to Coins
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Price</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(coinData.lastPrice)}</div>
            <div className="flex items-center space-x-1">
              {coinData.priceChangePercent >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span className={coinData.priceChangePercent >= 0 ? 'text-green-500' : 'text-red-500'}>
                {formatPercent(coinData.priceChangePercent)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Market Cap</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(coinData.marketCap)}</div>
            <p className="text-xs text-muted-foreground">
              Market capitalization
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24h Volume</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(coinData.volume)}</div>
            <p className="text-xs text-muted-foreground">
              Trading volume (24h)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Auto Trading</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <Badge variant={strategyConfig?.autoTrading ? "default" : "secondary"}>
                {strategyConfig?.autoTrading ? 'Active' : 'Inactive'}
              </Badge>
              <Button
                size="sm"
                onClick={toggleAutoTrading}
                variant={strategyConfig?.autoTrading ? "destructive" : "default"}
              >
                {strategyConfig?.autoTrading ? (
                  <><Pause className="h-4 w-4 mr-1" /> Stop</>
                ) : (
                  <><Play className="h-4 w-4 mr-1" /> Start</>
                )}
              </Button>
            </div>
            {strategyConfig?.allocation && (
              <p className="text-xs text-muted-foreground mt-2">
                Allocation: {formatCurrency(strategyConfig.allocation)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="chart" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="chart">Price Chart</TabsTrigger>
          <TabsTrigger value="signals">Signals</TabsTrigger>
          <TabsTrigger value="trades">Trade Log</TabsTrigger>
          <TabsTrigger value="strategy">Strategy</TabsTrigger>
        </TabsList>
        
        <TabsContent value="chart" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Price Chart</CardTitle>
              <CardDescription>
                {coinData.name} price action with technical indicators and signals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PriceChart 
                coin={{
                  id: coinData.symbol,
                  symbol: coinData.symbol,
                  name: coinData.name,
                  currentPrice: coinData.lastPrice,
                  marketCap: coinData.marketCap || 0,
                  volume24h: coinData.volume,
                  change24h: coinData.priceChangePercent,
                  rank: 1
                }}
                priceHistory={klines.map(k => ({
                  timestamp: k.timestamp.toString(),
                  open: k.open,
                  high: k.high,
                  low: k.low,
                  close: k.close,
                  volume: k.volume
                }))}
                signals={signals.map(s => ({
                  ...s,
                  isExecuted: false // This would be determined by checking against trades
                }))}
                technicalData={{
                  rsi: 45 + (coinData.priceChangePercent > 0 ? coinData.priceChangePercent * 2 : coinData.priceChangePercent), // RSI based on price momentum
                  ma50: coinData.lastPrice * 0.98,
                  ma200: coinData.lastPrice * 0.95
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="signals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Trading Signals</CardTitle>
              <CardDescription>
                Recent buy/sell signals for {coinData.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {signals.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No signals available yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {signals.map((signal) => (
                    <div key={signal.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center space-x-2">
                        <Badge variant={signal.type === 'BUY' ? 'default' : 'destructive'}>
                          {signal.type}
                        </Badge>
                        <span className="font-medium">{formatCurrency(signal.price)}</span>
                        {signal.reason && (
                          <span className="text-sm text-muted-foreground">
                            ({signal.reason})
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">
                          {formatDate(signal.createdAt)}
                        </div>
                        <div className="text-xs">
                          Strength: {signal.strength.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="trades" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Trade History</CardTitle>
              <CardDescription>
                Executed trades for {coinData.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {trades.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No trades executed yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {trades.map((trade) => (
                    <div key={trade.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center space-x-2">
                        <Badge variant={trade.type === 'BUY' ? 'default' : 'destructive'}>
                          {trade.type}
                        </Badge>
                        <span className="font-medium">
                          {trade.quantity} {coinData.baseSymbol}
                        </span>
                        <span className="text-muted-foreground">
                          @ {formatCurrency(trade.price)}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {formatCurrency(trade.total)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(trade.createdAt)}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {trade.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="strategy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Strategy Configuration</CardTitle>
              <CardDescription>
                Trading bot settings for {coinData.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {strategyConfig ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Auto Trading</label>
                      <p className="text-2xl font-bold">
                        {strategyConfig.autoTrading ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Allocation</label>
                      <p className="text-2xl font-bold">
                        {formatCurrency(strategyConfig.allocation)}
                      </p>
                    </div>
                  </div>
                  {strategyConfig.customParams && (
                    <div>
                      <label className="text-sm font-medium">Custom Parameters</label>
                      <pre className="text-xs bg-muted p-2 rounded">
                        {JSON.stringify(strategyConfig.customParams, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No strategy configuration found.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}