'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, BarChart3, PieChart } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart as RePieChart, Pie, Cell } from 'recharts';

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

interface MarketCapTrendsProps {
  marketData: MarketData | null;
}

export function MarketCapTrends({ marketData }: MarketCapTrendsProps) {
  if (!marketData) {
    return <div>Loading market cap trends...</div>;
  }

  const formatCurrency = (value: number): string => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  // Mock historical data for demonstration
  // In a real app, this would come from the API
  const generateMockData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      // Generate some realistic-looking mock data with trends
      const trendFactor = 1 + (0.01 * (30 - i) / 30); // Slight upward trend
      const randomFactor = 0.95 + Math.random() * 0.1; // Random variation
      
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        total: marketData.totalMarketCap * trendFactor * randomFactor,
        total2: marketData.total2MarketCap * trendFactor * randomFactor * (0.8 + Math.random() * 0.4),
        total3: marketData.total3MarketCap * trendFactor * randomFactor * (0.7 + Math.random() * 0.6),
      });
    }
    
    return data;
  };

  const chartData = generateMockData();

  // Data for pie chart
  const pieData = [
    { name: 'Bitcoin', value: marketData.btcDominance, color: '#f7931a' },
    { name: 'Ethereum', value: marketData.ethDominance, color: '#627eea' },
    { name: 'Other Altcoins', value: 100 - marketData.btcDominance - marketData.ethDominance, color: '#3b82f6' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Market Cap Trends
          </CardTitle>
          <CardDescription>
            Total market capitalization trends over the past 30 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value) => `$${(value / 1e12).toFixed(1)}T`} />
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value), '']}
                  labelStyle={{ color: '#000' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stackId="1" 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  name="Total Market Cap"
                />
                <Area 
                  type="monotone" 
                  dataKey="total2" 
                  stackId="2" 
                  stroke="#82ca9d" 
                  fill="#82ca9d" 
                  name="Altcoin Market Cap (ex-BTC)"
                />
                <Area 
                  type="monotone" 
                  dataKey="total3" 
                  stackId="3" 
                  stroke="#ffc658" 
                  fill="#ffc658" 
                  name="Altcoin Market Cap (ex-BTC/ETH)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <PieChart className="h-5 w-5 mr-2" />
              Market Distribution
            </CardTitle>
            <CardDescription>
              Market cap distribution by major categories
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
                </RePieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Market Cap Breakdown</CardTitle>
            <CardDescription>
              Current market cap values by category
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">Total Market Cap</span>
                  <span className="font-medium">{formatCurrency(marketData.totalMarketCap)}</span>
                </div>
                <Progress value={100} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">Altcoin Cap (Total2)</span>
                  <span className="font-medium">{formatCurrency(marketData.total2MarketCap)}</span>
                </div>
                <Progress value={(marketData.total2MarketCap / marketData.totalMarketCap) * 100} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">Altcoin ex-ETH Cap (Total3)</span>
                  <span className="font-medium">{formatCurrency(marketData.total3MarketCap)}</span>
                </div>
                <Progress value={(marketData.total3MarketCap / marketData.totalMarketCap) * 100} className="h-2" />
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
      </div>
    </div>
  );
}