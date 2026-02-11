'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Activity, BarChart3, AlertTriangle } from 'lucide-react';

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

interface MarketIndicatorsProps {
  marketData: MarketData | null;
}

export function MarketIndicators({ marketData }: MarketIndicatorsProps) {
  if (!marketData) {
    return <div>Loading market indicators...</div>;
  }

  const getFearGreedLabel = (value: number): { label: string; color: string; icon: 'up' | 'down' | 'neutral' } => {
    if (value <= 25) return { label: 'Extreme Fear', color: 'text-red-600', icon: 'down' };
    if (value <= 45) return { label: 'Fear', color: 'text-orange-500', icon: 'down' };
    if (value <= 55) return { label: 'Neutral', color: 'text-yellow-500', icon: 'neutral' };
    if (value <= 75) return { label: 'Greed', color: 'text-green-500', icon: 'up' };
    return { label: 'Extreme Greed', color: 'text-green-600', icon: 'up' };
  };

  const getAltseasonStatus = (value: number): { label: string; active: boolean; description: string } => {
    if (value > 75) {
      return { 
        label: 'Altcoin Season', 
        active: true, 
        description: 'Altcoins are outperforming Bitcoin. Consider increasing exposure to altcoins.' 
      };
    }
    return { 
      label: 'Bitcoin Season', 
      active: false, 
      description: 'Bitcoin is outperforming altcoins. Consider focusing on BTC and ETH.' 
    };
  };

  const getRsiStatus = (value: number): { label: string; color: string; recommendation: string } => {
    if (value > 70) {
      return { 
        label: 'Overbought', 
        color: 'text-red-600', 
        recommendation: 'Markets may be overextended. Consider taking profits or waiting for a pullback.' 
      };
    }
    if (value < 30) {
      return { 
        label: 'Oversold', 
        color: 'text-green-600', 
        recommendation: 'Markets may be oversold. Consider buying opportunities in strong projects.' 
      };
    }
    return { 
      label: 'Neutral', 
      color: 'text-yellow-500', 
      recommendation: 'Markets are in a neutral state. Continue with your normal strategy.' 
    };
  };

  const fearGreed = getFearGreedLabel(marketData.fearGreedIndex);
  const altseason = getAltseasonStatus(marketData.altseasonIndex);
  const rsiStatus = getRsiStatus(marketData.averageRsiTop100);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Fear & Greed Index
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{marketData.fearGreedIndex}</span>
              <Badge variant="outline" className={fearGreed.color}>
                {fearGreed.label}
              </Badge>
            </div>
            <Progress value={marketData.fearGreedIndex} className="h-2" />
            <div className="text-sm text-muted-foreground">
              {marketData.fearGreedIndex < 30
                ? "Extreme fear suggests potential buying opportunities as markets may be oversold."
                : marketData.fearGreedIndex > 70
                ? "Extreme greed indicates markets may be overbought and due for a correction."
                : "Market sentiment is neutral, with balanced fear and greed levels."
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Average RSI (Top 100)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{marketData.averageRsiTop100?.toFixed(1) || 'N/A'}</span>
              <Badge variant="outline" className={rsiStatus.color}>
                {rsiStatus.label}
              </Badge>
            </div>
            <Progress value={marketData.averageRsiTop100 || 50} className="h-2" />
            <div className="text-sm text-muted-foreground">
              {rsiStatus.recommendation}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Altseason Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{marketData.altseasonIndex.toFixed(0)}</span>
              <Badge variant={altseason.active ? "default" : "secondary"}>
                {altseason.label}
              </Badge>
            </div>
            <Progress value={marketData.altseasonIndex} className="h-2" />
            <div className="text-sm text-muted-foreground">
              {altseason.description}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Trading Strategy Recommendations
          </CardTitle>
          <CardDescription>
            Based on current market indicators
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">Market Sentiment Strategy</h4>
              <p className="text-sm text-muted-foreground">
                {marketData.fearGreedIndex < 30
                  ? "Consider contrarian buying strategies. Fear often presents opportunities at discounted prices."
                  : marketData.fearGreedIndex > 70
                  ? "Exercise caution with new positions. Consider taking partial profits on existing holdings."
                  : "Maintain a balanced approach with both long and short-term positions."
                }
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Asset Allocation</h4>
              <p className="text-sm text-muted-foreground">
                {altseason.active
                  ? "Increase allocation to mid and large-cap altcoins. Consider diversifying across different sectors."
                  : "Focus on Bitcoin and Ethereum as core holdings. Limit exposure to smaller altcoins."
                }
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Technical Analysis</h4>
              <p className="text-sm text-muted-foreground">
                {rsiStatus.label === 'Overbought'
                  ? "Look for potential reversal patterns. Consider tightening stop-losses on existing positions."
                  : rsiStatus.label === 'Oversold'
                  ? "Watch for bullish divergence patterns. Consider scaling into positions gradually."
                  : "Look for confirmation signals before entering new positions."
                }
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Risk Management</h4>
              <p className="text-sm text-muted-foreground">
                {marketData.btcDominance > 60
                  ? "High BTC dominance suggests lower market-wide correlation. Consider reducing position sizes."
                  : "Lower BTC dominance indicates higher correlation. Be prepared for potential market-wide moves."
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}