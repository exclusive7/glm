'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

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

interface RsiClusteringAnalysisProps {
  coins: Coin[];
  averageRsi: number;
}

export function RsiClusteringAnalysis({ coins, averageRsi }: RsiClusteringAnalysisProps) {
  // Generate mock RSI values for coins
  const generateRsiData = () => {
    return coins.slice(0, 50).map(coin => {
      // Generate random RSI values with some clustering
      let rsi;
      
      // Create some clustering around certain values
      const random = Math.random();
      if (random > 0.8) {
        // 20% chance of extreme values
        rsi = Math.random() > 0.5 ? 
          75 + Math.random() * 25 : // Overbought cluster
          5 + Math.random() * 25;   // Oversold cluster
      } else if (random > 0.5) {
        // 30% chance of neutral values
        rsi = 40 + Math.random() * 20; // Neutral cluster
      } else {
        // 50% chance of slightly biased values
        rsi = averageRsi + (Math.random() * 20 - 10);
      }
      
      return {
        ...coin,
        rsi: parseFloat(rsi.toFixed(1))
      };
    });
  };

  const coinsWithRsi = generateRsiData();
  
  // Calculate RSI distribution
  const calculateRsiDistribution = () => {
    const oversold = coinsWithRsi.filter(coin => coin.rsi < 30).length;
    const neutralLow = coinsWithRsi.filter(coin => coin.rsi >= 30 && coin.rsi < 50).length;
    const neutralHigh = coinsWithRsi.filter(coin => coin.rsi >= 50 && coin.rsi <= 70).length;
    const overbought = coinsWithRsi.filter(coin => coin.rsi > 70).length;
    
    return [
      { name: 'Oversold (<30)', value: oversold, color: '#10b981' },
      { name: 'Neutral Low (30-50)', value: neutralLow, color: '#84cc16' },
      { name: 'Neutral High (50-70)', value: neutralHigh, color: '#eab308' },
      { name: 'Overbought (>70)', value: overbought, color: '#ef4444' }
    ];
  };

  const rsiDistribution = calculateRsiDistribution();
  
  // Calculate market cap by RSI range
  const calculateMarketCapByRsi = () => {
    const oversold = coinsWithRsi
      .filter(coin => coin.rsi < 30)
      .reduce((sum, coin) => sum + coin.marketCap, 0);
      
    const neutralLow = coinsWithRsi
      .filter(coin => coin.rsi >= 30 && coin.rsi < 50)
      .reduce((sum, coin) => sum + coin.marketCap, 0);
      
    const neutralHigh = coinsWithRsi
      .filter(coin => coin.rsi >= 50 && coin.rsi <= 70)
      .reduce((sum, coin) => sum + coin.marketCap, 0);
      
    const overbought = coinsWithRsi
      .filter(coin => coin.rsi > 70)
      .reduce((sum, coin) => sum + coin.marketCap, 0);
    
    const total = oversold + neutralLow + neutralHigh + overbought;
    
    return [
      { name: 'Oversold', value: oversold, percentage: (oversold / total) * 100 },
      { name: 'Neutral Low', value: neutralLow, percentage: (neutralLow / total) * 100 },
      { name: 'Neutral High', value: neutralHigh, percentage: (neutralHigh / total) * 100 },
      { name: 'Overbought', value: overbought, percentage: (overbought / total) * 100 }
    ];
  };

  const marketCapByRsi = calculateMarketCapByRsi();
  
  const formatCurrency = (value: number): string => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const getMarketSentiment = () => {
    const oversoldPct = (rsiDistribution[0].value / coinsWithRsi.length) * 100;
    const overboughtPct = (rsiDistribution[3].value / coinsWithRsi.length) * 100;
    
    if (overboughtPct > 40) {
      return {
        label: "Broadly Overbought",
        color: "text-red-600",
        description: "A large portion of the market is overbought, suggesting potential for a market-wide pullback."
      };
    } else if (oversoldPct > 40) {
      return {
        label: "Broadly Oversold",
        color: "text-green-600",
        description: "A large portion of the market is oversold, suggesting potential for a market-wide rebound."
      };
    } else {
      return {
        label: "Balanced",
        color: "text-yellow-600",
        description: "The market shows a balanced distribution of RSI values, with no clear directional bias."
      };
    }
  };

  const marketSentiment = getMarketSentiment();

  // Custom tooltip for bar chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{payload[0].payload.name}</p>
          <p className="text-sm">Count: {payload[0].value}</p>
          <p className="text-sm">Percentage: {((payload[0].value / coinsWithRsi.length) * 100).toFixed(1)}%</p>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for pie chart
  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{payload[0].name}</p>
          <p className="text-sm">Market Cap: {formatCurrency(payload[0].value)}</p>
          <p className="text-sm">Percentage: {payload[0].percentage.toFixed(1)}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">RSI Distribution Analysis</h3>
        <p className="text-sm text-muted-foreground">
          How RSI values are distributed across the market
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">RSI Distribution</CardTitle>
            <CardDescription>
              Number of coins in each RSI range
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rsiDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#8884d8">
                    {rsiDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Market Cap by RSI</CardTitle>
            <CardDescription>
              Market capitalization distribution by RSI range
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={marketCapByRsi}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage.toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {marketCapByRsi.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={rsiDistribution[index].color} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Market Sentiment Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="font-medium">Overall Market Sentiment</h4>
              <p className="text-sm text-muted-foreground">
                Based on RSI distribution across the market
              </p>
            </div>
            <Badge variant="outline" className={marketSentiment.color}>
              {marketSentiment.label}
            </Badge>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h5 className="text-sm font-medium">RSI Distribution</h5>
              <div className="space-y-2">
                {rsiDistribution.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{item.value}</span>
                      <span className="text-xs text-muted-foreground">
                        ({((item.value / coinsWithRsi.length) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <h5 className="text-sm font-medium">Market Cap Distribution</h5>
              <div className="space-y-2">
                {marketCapByRsi.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: rsiDistribution[index].color }}
                      ></div>
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{formatCurrency(item.value)}</span>
                      <span className="text-xs text-muted-foreground">
                        ({item.percentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-muted/50 rounded-md">
            <h4 className="font-medium mb-2">Interpretation</h4>
            <p className="text-sm text-muted-foreground">
              {marketSentiment.description}
            </p>
            <div className="mt-3 space-y-2">
              <h5 className="text-sm font-medium">Trading Implications</h5>
              <ul className="text-xs text-muted-foreground space-y-1">
                {marketSentiment.label === "Broadly Overbought" ? (
                  <>
                    <li>• Consider taking profits on existing positions</li>
                    <li>• Wait for pullbacks before entering new positions</li>
                    <li>• Focus on quality projects that may be less affected by market corrections</li>
                  </>
                ) : marketSentiment.label === "Broadly Oversold" ? (
                  <>
                    <li>• Consider dollar-cost averaging into strong projects</li>
                    <li>• Look for reversal patterns on oversold coins</li>
                    <li>• Be selective as not all oversold coins will recover equally</li>
                  </>
                ) : (
                  <>
                    <li>• Continue with your normal trading strategy</li>
                    <li>• Focus on individual coin analysis rather than market-wide trends</li>
                    <li>• Maintain balanced risk management</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}