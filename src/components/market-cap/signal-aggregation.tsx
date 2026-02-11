'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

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

interface SignalAggregationProps {
  coins: Coin[];
}

export function SignalAggregation({ coins }: SignalAggregationProps) {
  const [signals, setSignals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch signals for all coins
  useEffect(() => {
    const fetchSignals = async () => {
      try {
        const response = await fetch('/api/signals');
        const data = await response.json();
        setSignals(data || []);
      } catch (error) {
        console.error('Error fetching signals:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSignals();
  }, []);

  // Categorize coins by market cap tier
  const largeCapCoins = coins.filter(coin => coin.marketCap > 10e9); // > $10B
  const midCapCoins = coins.filter(coin => coin.marketCap >= 1e9 && coin.marketCap <= 10e9); // $1B - $10B
  const smallCapCoins = coins.filter(coin => coin.marketCap < 1e9); // < $1B

  // Get signals for each tier
  const largeCapSignals = signals.filter(signal => 
    largeCapCoins.some(coin => coin.id === signal.coinId)
  );
  const midCapSignals = signals.filter(signal => 
    midCapCoins.some(coin => coin.id === signal.coinId)
  );
  const smallCapSignals = signals.filter(signal => 
    smallCapCoins.some(coin => coin.id === signal.coinId)
  );

  // Calculate signal distribution for each tier
  const calculateSignalDistribution = (tierSignals: any[]) => {
    const buySignals = tierSignals.filter(signal => signal.type === 'BUY').length;
    const sellSignals = tierSignals.filter(signal => signal.type === 'SELL').length;
    const totalSignals = tierSignals.length;
    
    if (totalSignals === 0) {
      return {
        buyPercent: 0,
        sellPercent: 0,
        neutralPercent: 100,
        totalSignals: 0,
        bias: 'neutral'
      };
    }
    
    const buyPercent = (buySignals / totalSignals) * 100;
    const sellPercent = (sellSignals / totalSignals) * 100;
    const neutralPercent = 100 - buyPercent - sellPercent;
    
    let bias = 'neutral';
    if (buyPercent > sellPercent + 10) bias = 'bullish';
    else if (sellPercent > buyPercent + 10) bias = 'bearish';
    
    return {
      buyPercent,
      sellPercent,
      neutralPercent,
      totalSignals,
      bias
    };
  };

  const largeCapDistribution = calculateSignalDistribution(largeCapSignals);
  const midCapDistribution = calculateSignalDistribution(midCapSignals);
  const smallCapDistribution = calculateSignalDistribution(smallCapSignals);

  const getBiasColor = (bias: string) => {
    switch (bias) {
      case 'bullish': return 'text-green-600';
      case 'bearish': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getBiasBadge = (bias: string) => {
    switch (bias) {
      case 'bullish': return <Badge className="bg-green-100 text-green-800">Bullish</Badge>;
      case 'bearish': return <Badge variant="destructive">Bearish</Badge>;
      default: return <Badge variant="outline">Neutral</Badge>;
    }
  };

  const getBiasIcon = (bias: string) => {
    switch (bias) {
      case 'bullish': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'bearish': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-yellow-600" />;
    }
  };

  if (loading) {
    return <div>Loading signal aggregation...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center">
              Large-Cap Signals
              {getBiasIcon(largeCapDistribution.bias)}
            </CardTitle>
            <CardDescription>
              {largeCapCoins.length} coins
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Bias</span>
                {getBiasBadge(largeCapDistribution.bias)}
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Buy</span>
                  <span>{largeCapDistribution.buyPercent.toFixed(0)}%</span>
                </div>
                <Progress value={largeCapDistribution.buyPercent} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Sell</span>
                  <span>{largeCapDistribution.sellPercent.toFixed(0)}%</span>
                </div>
                <Progress value={largeCapDistribution.sellPercent} className="h-2" />
              </div>
              
              <div className="text-xs text-muted-foreground">
                {largeCapDistribution.totalSignals} total signals
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center">
              Mid-Cap Signals
              {getBiasIcon(midCapDistribution.bias)}
            </CardTitle>
            <CardDescription>
              {midCapCoins.length} coins
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Bias</span>
                {getBiasBadge(midCapDistribution.bias)}
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Buy</span>
                  <span>{midCapDistribution.buyPercent.toFixed(0)}%</span>
                </div>
                <Progress value={midCapDistribution.buyPercent} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Sell</span>
                  <span>{midCapDistribution.sellPercent.toFixed(0)}%</span>
                </div>
                <Progress value={midCapDistribution.sellPercent} className="h-2" />
              </div>
              
              <div className="text-xs text-muted-foreground">
                {midCapDistribution.totalSignals} total signals
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center">
              Small-Cap Signals
              {getBiasIcon(smallCapDistribution.bias)}
            </CardTitle>
            <CardDescription>
              {smallCapCoins.length} coins
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Bias</span>
                {getBiasBadge(smallCapDistribution.bias)}
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Buy</span>
                  <span>{smallCapDistribution.buyPercent.toFixed(0)}%</span>
                </div>
                <Progress value={smallCapDistribution.buyPercent} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Sell</span>
                  <span>{smallCapDistribution.sellPercent.toFixed(0)}%</span>
                </div>
                <Progress value={smallCapDistribution.sellPercent} className="h-2" />
              </div>
              
              <div className="text-xs text-muted-foreground">
                {smallCapDistribution.totalSignals} total signals
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Market Signal Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Large-Cap Interpretation</h4>
              <p className="text-xs text-muted-foreground">
                {largeCapDistribution.bias === 'bullish'
                  ? "Strong bullish bias in large-caps suggests institutional confidence and market stability."
                  : largeCapDistribution.bias === 'bearish'
                  ? "Bearish bias in large-caps indicates potential market-wide downturn or risk aversion."
                  : "Neutral signals in large-caps suggest a balanced market with no clear directional bias."
                }
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Mid-Cap Interpretation</h4>
              <p className="text-xs text-muted-foreground">
                {midCapDistribution.bias === 'bullish'
                  ? "Bullish bias in mid-caps suggests growing confidence in established but not dominant projects."
                  : midCapDistribution.bias === 'bearish'
                  ? "Bearish bias in mid-caps indicates risk aversion away from mid-tier projects."
                  : "Neutral signals in mid-caps suggest a wait-and-see approach from investors."
                }
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Small-Cap Interpretation</h4>
              <p className="text-xs text-muted-foreground">
                {smallCapDistribution.bias === 'bullish'
                  ? "Bullish bias in small-caps indicates high risk appetite and speculative interest."
                  : smallCapDistribution.bias === 'bearish'
                  ? "Bearish bias in small-caps suggests flight to safety and reduced speculative activity."
                  : "Neutral signals in small-caps indicate balanced speculative activity."
                }
              </p>
            </div>
          </div>
          
          <div className="pt-2 border-t">
            <h4 className="text-sm font-medium mb-2">Market Health Meter</h4>
            <div className="flex items-center space-x-2">
              <Progress 
                value={
                  largeCapDistribution.bias === 'bullish' ? 75 :
                  largeCapDistribution.bias === 'bearish' ? 25 : 50
                } 
                className="flex-1 h-2" 
              />
              <span className={`text-sm font-medium ${getBiasColor(largeCapDistribution.bias)}`}>
                {largeCapDistribution.bias === 'bullish' ? 'Healthy' :
                 largeCapDistribution.bias === 'bearish' ? 'Cautious' : 'Neutral'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Based on signal distribution across market cap tiers
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}