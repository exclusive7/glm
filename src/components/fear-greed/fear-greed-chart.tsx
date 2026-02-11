'use client';

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, Area, AreaChart } from 'recharts';

interface FearGreedChartProps {
  currentValue: number;
  timeframe: string;
}

export function FearGreedChart({ currentValue, timeframe }: FearGreedChartProps) {
  // Generate mock historical data for demonstration
  // In a real app, this would come from the API
  const generateMockData = () => {
    const data = [];
    const now = new Date();
    
    // Determine number of data points based on timeframe
    let dataPoints = 30;
    let dateFormat = 'MMM dd';
    
    switch (timeframe) {
      case '7D':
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
    }
    
    for (let i = dataPoints - 1; i >= 0; i--) {
      const date = new Date(now);
      
      if (timeframe === '7D') {
        date.setDate(date.getDate() - i);
      } else if (timeframe === '1M') {
        date.setDate(date.getDate() - i);
      } else if (timeframe === '3M') {
        date.setDate(date.getDate() - (i * 7));
      } else if (timeframe === '1Y') {
        date.setMonth(date.getMonth() - i);
      }
      
      // Generate some realistic-looking mock data with trends
      const baseValue = 50;
      const randomFactor = Math.random() * 40 - 20; // Random variation between -20 and +20
      const trendFactor = Math.sin(i / dataPoints * Math.PI) * 20; // Sinusoidal trend
      
      let value = baseValue + randomFactor + trendFactor;
      
      // Ensure value is within bounds
      value = Math.max(0, Math.min(100, value));
      
      // Make the last value match the current value
      if (i === 0) {
        value = currentValue;
      }
      
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: Math.round(value),
      });
    }
    
    return data;
  };

  const chartData = generateMockData();

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      
      let sentiment = '';
      let sentimentColor = '';
      
      if (value <= 25) {
        sentiment = 'Extreme Fear';
        sentimentColor = 'text-red-600';
      } else if (value <= 45) {
        sentiment = 'Fear';
        sentimentColor = 'text-orange-500';
      } else if (value <= 55) {
        sentiment = 'Neutral';
        sentimentColor = 'text-yellow-500';
      } else if (value <= 75) {
        sentiment = 'Greed';
        sentimentColor = 'text-green-500';
      } else {
        sentiment = 'Extreme Greed';
        sentimentColor = 'text-green-600';
      }
      
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{`${label}`}</p>
          <p className="text-sm">Fear & Greed: {value}</p>
          <p className={`text-sm ${sentimentColor}`}>{sentiment}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis domain={[0, 100]} />
          <Tooltip content={<CustomTooltip />} />
          
          <ReferenceLine y={25} stroke="#ef4444" strokeDasharray="5 5" />
          <ReferenceLine y={45} stroke="#f97316" strokeDasharray="5 5" />
          <ReferenceLine y={55} stroke="#eab308" strokeDasharray="5 5" />
          <ReferenceLine y={75} stroke="#22c55e" strokeDasharray="5 5" />
          
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke="#8884d8" 
            fill="#8884d8" 
            fillOpacity={0.3}
          />
        </AreaChart>
      </ResponsiveContainer>
      
      <div className="flex justify-between mt-4 text-xs text-muted-foreground">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span>Extreme Fear (0-25)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
          <span>Fear (25-45)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <span>Neutral (45-55)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>Greed (55-75)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-green-600 rounded-full"></div>
          <span>Extreme Greed (75-100)</span>
        </div>
      </div>
    </div>
  );
}