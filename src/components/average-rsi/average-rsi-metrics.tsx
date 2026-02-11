'use client';

import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';

interface AverageRsiMetricsProps {
  averageRsiTop100: number;
}

export function AverageRsiMetrics({ averageRsiTop100 }: AverageRsiMetricsProps) {
  // Generate mock RSI values for different market segments
  const generateMockRsiValues = () => {
    // Create some variation around the average RSI
    const randomFactor = () => Math.random() * 10 - 5; // Random variation between -5 and +5
    
    return {
      top10: Math.max(0, Math.min(100, averageRsiTop100 + randomFactor() + 5)),
      top50: Math.max(0, Math.min(100, averageRsiTop100 + randomFactor())),
      top100: averageRsiTop100
    };
  };

  const rsiValues = generateMockRsiValues();

  const getRsiStatus = (value: number): { label: string; color: string } => {
    if (value > 70) return { label: 'Overbought', color: 'text-red-600' };
    if (value < 30) return { label: 'Oversold', color: 'text-green-600' };
    return { label: 'Neutral', color: 'text-yellow-600' };
  };

  const getRsiBadge = (value: number) => {
    const status = getRsiStatus(value);
    if (status.label === 'Overbought') return <Badge variant="destructive">{status.label}</Badge>;
    if (status.label === 'Oversold') return <Badge className="bg-green-100 text-green-800">{status.label}</Badge>;
    return <Badge variant="outline">{status.label}</Badge>;
  };

  const getProgressColor = (value: number) => {
    if (value > 70) return 'bg-red-500';
    if (value < 30) return 'bg-green-500';
    return 'bg-yellow-500';
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top 10 Average</CardTitle>
            <CardDescription>
              Average RSI of top 10 coins
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold">{rsiValues.top10.toFixed(1)}</span>
                {getRsiBadge(rsiValues.top10)}
              </div>
              <Progress value={rsiValues.top10} className="h-2" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top 50 Average</CardTitle>
            <CardDescription>
              Average RSI of top 50 coins
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold">{rsiValues.top50.toFixed(1)}</span>
                {getRsiBadge(rsiValues.top50)}
              </div>
              <Progress value={rsiValues.top50} className="h-2" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top 100 Average</CardTitle>
            <CardDescription>
              Average RSI of top 100 coins
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold">{rsiValues.top100.toFixed(1)}</span>
                {getRsiBadge(rsiValues.top100)}
              </div>
              <Progress value={rsiValues.top100} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-3">
        <h4 className="font-medium">RSI Analysis</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 border rounded-md">
            <h5 className="text-sm font-medium mb-1">Market Momentum</h5>
            <p className="text-xs text-muted-foreground">
              {rsiValues.top100 > 70
                ? "The market is showing strong upward momentum but may be overextended."
                : rsiValues.top100 < 30
                ? "The market is showing strong downward momentum but may be oversold."
                : "The market is showing balanced momentum with no clear directional bias."
              }
            </p>
          </div>
          
          <div className="p-3 border rounded-md">
            <h5 className="text-sm font-medium mb-1">Large Cap vs. Market</h5>
            <p className="text-xs text-muted-foreground">
              {rsiValues.top10 > rsiValues.top100
                ? "Large caps are stronger than the broader market, indicating a flight to quality."
                : rsiValues.top10 < rsiValues.top100
                ? "Large caps are weaker than the broader market, indicating capital rotation to smaller assets."
                : "Large caps are in line with the broader market."
              }
            </p>
          </div>
          
          <div className="p-3 border rounded-md">
            <h5 className="text-sm font-medium mb-1">Market Breadth</h5>
            <p className="text-xs text-muted-foreground">
              {Math.abs(rsiValues.top10 - rsiValues.top100) > 10
                ? "There's a significant divergence between large caps and the broader market."
                : "Large caps and the broader market are showing similar momentum."
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}