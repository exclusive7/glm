'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, Area, AreaChart } from 'recharts';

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

interface Signal {
  id: string;
  type: 'BUY' | 'SELL';
  strength: number;
  price: number;
  reason?: string;
  createdAt: string;
  isExecuted: boolean;
}

interface PriceHistory {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface TechnicalData {
  rsi?: number;
  macd?: number;
  macdSignal?: number;
  macdHistogram?: number;
  ma50?: number;
  ma200?: number;
  bollingerUpper?: number;
  bollingerLower?: number;
}

interface PriceChartProps {
  coin: Coin;
  priceHistory: PriceHistory[];
  signals: Signal[];
  technicalData: TechnicalData | null;
}

export function PriceChart({ coin, priceHistory, signals, technicalData }: PriceChartProps) {
  const [timeframe, setTimeframe] = useState('1D');
  const [showMA, setShowMA] = useState(true);
  const [showRSI, setShowRSI] = useState(false);
  const [showSignals, setShowSignals] = useState(true);

  const formatCurrency = (value: number): string => {
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  // Process price history for chart
  const chartData = priceHistory.map(item => ({
    date: new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    time: new Date(item.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    timestamp: item.timestamp,
    price: item.close,
    volume: item.volume,
    ma50: technicalData?.ma50 || null,
    ma200: technicalData?.ma200 || null,
    bollingerUpper: technicalData?.bollingerUpper || null,
    bollingerLower: technicalData?.bollingerLower || null,
  })).reverse(); // Reverse to show oldest to newest

  // Process signals for chart
  const signalData = signals.map(signal => ({
    date: new Date(signal.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    time: new Date(signal.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    timestamp: signal.createdAt,
    type: signal.type,
    price: signal.price,
    strength: signal.strength,
    reason: signal.reason,
    isExecuted: signal.isExecuted
  }));

  // Custom tooltip for price chart
  const PriceTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{`${label}`}</p>
          <p className="text-sm">Price: {formatCurrency(payload[0].value)}</p>
          {showMA && payload[0].payload.ma50 && (
            <p className="text-sm">MA(50): {formatCurrency(payload[0].payload.ma50)}</p>
          )}
          {showMA && payload[0].payload.ma200 && (
            <p className="text-sm">MA(200): {formatCurrency(payload[0].payload.ma200)}</p>
          )}
          <p className="text-sm">Volume: {formatCurrency(payload[0].payload.volume)}</p>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for RSI chart
  const RsiTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{`${label}`}</p>
          <p className="text-sm">RSI: {payload[0].value?.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  // Custom dot for signals
  const SignalDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (!showSignals || !payload.signal) return null;
    
    return (
      <g>
        <circle 
          cx={cx} 
          cy={cy} 
          r={6} 
          fill={payload.signal.type === 'BUY' ? '#10b981' : '#ef4444'}
          stroke="#fff"
          strokeWidth={2}
        />
      </g>
    );
  };

  // Merge price data with signal data
  const mergedData = chartData.map(item => {
    const signal = signalData.find(s => 
      new Date(s.timestamp).getTime() === new Date(item.timestamp).getTime()
    );
    
    return {
      ...item,
      signal: signal || null
    };
  });

  // Calculate RSI data (simplified for demo)
  const rsiData = chartData.map((item, index) => {
    // In a real app, this would be calculated from the price data
    return {
      date: item.date,
      rsi: technicalData?.rsi || 50 + (Math.random() * 20 - 10) // Mock RSI data
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button
            variant={timeframe === '1H' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeframe('1H')}
          >
            1H
          </Button>
          <Button
            variant={timeframe === '4H' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeframe('4H')}
          >
            4H
          </Button>
          <Button
            variant={timeframe === '1D' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeframe('1D')}
          >
            1D
          </Button>
          <Button
            variant={timeframe === '1W' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeframe('1W')}
          >
            1W
          </Button>
          <Button
            variant={timeframe === '1M' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeframe('1M')}
          >
            1M
          </Button>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant={showMA ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowMA(!showMA)}
          >
            MA
          </Button>
          <Button
            variant={showRSI ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowRSI(!showRSI)}
          >
            RSI
          </Button>
          <Button
            variant={showSignals ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowSignals(!showSignals)}
          >
            Signals
          </Button>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={mergedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={['dataMin - 100', 'dataMax + 100']} />
            <Tooltip content={<PriceTooltip />} />
            <Legend />
            
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#8884d8" 
              fill="#8884d8" 
              fillOpacity={0.3}
              name="Price"
            />
            
            {showMA && technicalData?.ma50 && (
              <Line 
                type="monotone" 
                dataKey="ma50" 
                stroke="#ff7300" 
                dot={false}
                name="MA(50)"
              />
            )}
            
            {showMA && technicalData?.ma200 && (
              <Line 
                type="monotone" 
                dataKey="ma200" 
                stroke="#00ff00" 
                dot={false}
                name="MA(200)"
              />
            )}
            
            {showSignals && <Line dataKey="signal" shape={<SignalDot />} />}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {showRSI && (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rsiData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip content={<RsiTooltip />} />
              <Legend />
              
              <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="5 5" />
              <ReferenceLine y={30} stroke="#10b981" strokeDasharray="5 5" />
              
              <Line 
                type="monotone" 
                dataKey="rsi" 
                stroke="#8884d8" 
                dot={false}
                name="RSI(14)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Buy Signal</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Sell Signal</span>
          </div>
        </div>
        
        <div>
          {technicalData?.rsi && (
            <span>Current RSI: {technicalData.rsi.toFixed(1)}</span>
          )}
        </div>
      </div>
    </div>
  );
}