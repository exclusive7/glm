'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line } from 'recharts';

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

interface MarketCapChartsProps {
  marketData: MarketData | null;
  timeframe: string;
}

export function MarketCapCharts({ marketData, timeframe }: MarketCapChartsProps) {
  const formatCurrency = (value: number): string => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  // Generate mock historical data for demonstration
  // In a real app, this would come from the API
  const generateMockData = () => {
    const data = [];
    const now = new Date();
    
    // Determine number of data points based on timeframe
    let dataPoints = 30;
    let dateFormat = 'MMM dd';
    
    switch (timeframe) {
      case '1D':
        dataPoints = 24;
        dateFormat = 'HH:mm';
        break;
      case '1W':
        dataPoints = 7;
        dateFormat = 'EEE';
        break;
      case '1M':
        dataPoints = 30;
        dateFormat = 'MMM dd';
        break;
      case '3M':
        dataPoints = 12;
        dateFormat = 'MMM dd';
        break;
      case '1Y':
        dataPoints = 12;
        dateFormat = 'MMM';
        break;
      case 'ALL':
        dataPoints = 24;
        dateFormat = 'MMM yy';
        break;
    }
    
    for (let i = dataPoints - 1; i >= 0; i--) {
      const date = new Date(now);
      
      if (timeframe === '1D') {
        date.setHours(date.getHours() - i);
      } else if (timeframe === '1W') {
        date.setDate(date.getDate() - i);
      } else if (timeframe === '1M') {
        date.setDate(date.getDate() - i);
      } else if (timeframe === '3M') {
        date.setDate(date.getDate() - (i * 7));
      } else if (timeframe === '1Y') {
        date.setMonth(date.getMonth() - i);
      } else {
        date.setMonth(date.getMonth() - (i * 6));
      }
      
      // Generate some realistic-looking mock data with trends
      const trendFactor = 1 + (0.01 * (dataPoints - i) / dataPoints); // Slight upward trend
      const randomFactor = 0.95 + Math.random() * 0.1; // Random variation
      
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        total: marketData ? marketData.totalMarketCap * trendFactor * randomFactor : 2.5e12,
        total2: marketData ? marketData.total2MarketCap * trendFactor * randomFactor * (0.8 + Math.random() * 0.4) : 1.5e12,
        total3: marketData ? marketData.total3MarketCap * trendFactor * randomFactor * (0.7 + Math.random() * 0.6) : 1.0e12,
        btcDominance: marketData ? marketData.btcDominance + (Math.random() * 4 - 2) : 50,
        ethDominance: marketData ? marketData.ethDominance + (Math.random() * 2 - 1) : 18,
      });
    }
    
    return data;
  };

  const chartData = generateMockData();

  // Custom tooltip for market cap chart
  const MarketCapTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for dominance chart
  const DominanceTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value?.toFixed(2)}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (!marketData) {
    return <div>Loading market cap charts...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Total Market Capitalization</CardTitle>
          <CardDescription>
            Comparison of total market cap, altcoin cap (excluding BTC), and altcoin cap (excluding BTC/ETH)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value) => `$${(value / 1e12).toFixed(1)}T`} />
                <Tooltip content={<MarketCapTooltip />} />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  fillOpacity={0.3}
                  name="Total Market Cap"
                />
                <Area 
                  type="monotone" 
                  dataKey="total2" 
                  stroke="#82ca9d" 
                  fill="#82ca9d" 
                  fillOpacity={0.3}
                  name="Altcoin Market Cap (ex-BTC)"
                />
                <Area 
                  type="monotone" 
                  dataKey="total3" 
                  stroke="#ffc658" 
                  fill="#ffc658" 
                  fillOpacity={0.3}
                  name="Altcoin Market Cap (ex-BTC/ETH)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Market Dominance Trends</CardTitle>
          <CardDescription>
            Bitcoin and Ethereum dominance over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip content={<DominanceTooltip />} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="btcDominance" 
                  stroke="#f7931a" 
                  strokeWidth={2}
                  name="Bitcoin Dominance"
                />
                <Line 
                  type="monotone" 
                  dataKey="ethDominance" 
                  stroke="#627eea" 
                  strokeWidth={2}
                  name="Ethereum Dominance"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Market Cap Analysis</CardTitle>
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
            
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground">
                {marketData.total2MarketCap > marketData.totalMarketCap * 0.5
                  ? "Altcoins represent more than 50% of the total market cap, indicating strong altcoin performance."
                  : "Bitcoin represents a significant portion of the total market cap, indicating strong BTC dominance."
                }
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dominance Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Bitcoin Dominance</span>
                <span className="font-medium">{marketData.btcDominance.toFixed(2)}%</span>
              </div>
              <Progress value={marketData.btcDominance} className="h-2" />
              
              <div className="flex justify-between">
                <span className="text-sm">Ethereum Dominance</span>
                <span className="font-medium">{marketData.ethDominance.toFixed(2)}%</span>
              </div>
              <Progress value={marketData.ethDominance} className="h-2" />
              
              <div className="flex justify-between">
                <span className="text-sm">Other Altcoins</span>
                <span className="font-medium">
                  {(100 - marketData.btcDominance - marketData.ethDominance).toFixed(2)}%
                </span>
              </div>
              <Progress value={100 - marketData.btcDominance - marketData.ethDominance} className="h-2" />
            </div>
            
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground">
                {marketData.btcDominance > 60
                  ? "High BTC dominance suggests investors are moving into Bitcoin for safety."
                  : "Lower BTC dominance signals money moving into altcoins (risk-on behavior)."
                }
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}