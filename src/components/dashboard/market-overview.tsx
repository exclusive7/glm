'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';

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

interface MarketOverviewProps {
  marketData: MarketData | null;
}

export function MarketOverview({ marketData }: MarketOverviewProps) {
  if (!marketData) {
    return <div>Loading market overview...</div>;
  }

  const formatCurrency = (value: number): string => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const getFearGreedLabel = (value: number): { label: string; color: string } => {
    if (value <= 25) return { label: 'Extreme Fear', color: 'text-red-600' };
    if (value <= 45) return { label: 'Fear', color: 'text-orange-500' };
    if (value <= 55) return { label: 'Neutral', color: 'text-yellow-500' };
    if (value <= 75) return { label: 'Greed', color: 'text-green-500' };
    return { label: 'Extreme Greed', color: 'text-green-600' };
  };

  const getAltseasonStatus = (value: number): { label: string; active: boolean } => {
    if (value > 75) return { label: 'Altcoin Season', active: true };
    return { label: 'Bitcoin Season', active: false };
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <DollarSign className="h-5 w-5 mr-2" />
            Market Capitalization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm">Total Market Cap</span>
              <span className="font-medium">{formatCurrency(marketData.totalMarketCap)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Altcoin Cap (Total2)</span>
              <span className="font-medium">{formatCurrency(marketData.total2MarketCap)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Altcoin ex-ETH Cap (Total3)</span>
              <span className="font-medium">{formatCurrency(marketData.total3MarketCap)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Dominance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm">Bitcoin Dominance</span>
                <span className="font-medium">{marketData.btcDominance.toFixed(2)}%</span>
              </div>
              <Progress value={marketData.btcDominance} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm">Ethereum Dominance</span>
                <span className="font-medium">{marketData.ethDominance.toFixed(2)}%</span>
              </div>
              <Progress value={marketData.ethDominance} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Sentiment & Momentum
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Fear & Greed Index</span>
              <Badge variant="outline" className={getFearGreedLabel(marketData.fearGreedIndex).color}>
                {marketData.fearGreedIndex} - {getFearGreedLabel(marketData.fearGreedIndex).label}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Average RSI (Top 100)</span>
              <span className="font-medium">{marketData.averageRsiTop100?.toFixed(1) || 'N/A'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Market Phase</span>
              <Badge variant={getAltseasonStatus(marketData.altseasonIndex).active ? "default" : "secondary"}>
                {getAltseasonStatus(marketData.altseasonIndex).label}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Market Interpretation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {marketData.btcDominance > 60 
              ? "Bitcoin dominance is high, indicating a risk-off market with capital flowing to BTC."
              : "Bitcoin dominance is declining, suggesting capital rotation into altcoins."
            }
          </p>
          <p className="text-sm text-muted-foreground">
            {marketData.fearGreedIndex < 30
              ? "Extreme fear suggests potential buying opportunities as markets may be oversold."
              : marketData.fearGreedIndex > 70
              ? "Extreme greed indicates markets may be overbought and due for a correction."
              : "Market sentiment is neutral, with balanced fear and greed levels."
            }
          </p>
          <p className="text-sm text-muted-foreground">
            {marketData.altseasonIndex > 75
              ? "Altcoin season is active, with altcoins outperforming Bitcoin."
              : "Bitcoin season is active, with Bitcoin outperforming most altcoins."
            }
          </p>
        </CardContent>
      </Card>
    </div>
  );
}