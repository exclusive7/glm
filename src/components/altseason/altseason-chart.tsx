'use client';

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, Area, AreaChart } from 'recharts';

interface AltseasonChartProps {
  currentValue: number;
  btcDominance: number;
  timeframe: string;
}

export function AltseasonChart({ currentValue, btcDominance, timeframe }: AltseasonChartProps) {
  // Generate mock historical data for demonstration
  // In a real app, this would come from the API
  const generateMockData = () => {
    const data = [];
    const now = new Date();
    
    // Determine number of data points based on timeframe
    let dataPoints = 12;
    let dateFormat = 'MMM dd';
    
    switch (timeframe) {
      case '1M':
        dataPoints = 30;
        dateFormat = 'MMM dd';
        break;
      case '3M':
        dataPoints = 12;
        dateFormat = 'MMM dd';
        break;
      case '6M':
        dataPoints = 24;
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
      
      if (timeframe === '1M') {
        date.setDate(date.getDate() - i);
      } else if (timeframe === '3M' || timeframe === '6M') {
        date.setDate(date.getDate() - (i * (timeframe === '3M' ? 7 : 7)));
      } else if (timeframe === '1Y') {
        date.setMonth(date.getMonth() - i);
      } else {
        date.setMonth(date.getMonth() - (i * 6));
      }
      
      // Generate some realistic-looking mock data with trends
      // Altseason and BTC dominance generally have an inverse relationship
      const baseAltseason = 50;
      const baseBtcDominance = 50;
      
      // Create inverse relationship with some noise
      const randomFactor = Math.random() * 20 - 10;
      const trendFactor = Math.sin(i / dataPoints * Math.PI) * 30;
      
      let altseasonValue = baseAltseason + randomFactor + trendFactor;
      let btcDominanceValue = baseBtcDominance - randomFactor - trendFactor + 10;
      
      // Ensure values are within bounds
      altseasonValue = Math.max(0, Math.min(100, altseasonValue));
      btcDominanceValue = Math.max(20, Math.min(80, btcDominanceValue));
      
      // Make the last values match the current values
      if (i === 0) {
        altseasonValue = currentValue;
        btcDominanceValue = btcDominance;
      }
      
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        altseasonIndex: Math.round(altseasonValue),
        btcDominance: Math.round(btcDominanceValue),
      });
    }
    
    return data;
  };

  const chartData = generateMockData();

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md shadow-md p-3">
          <p className="font-medium">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
              {entry.name === 'Altseason Index' ? '%' : '%'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis domain={[0, 100]} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          
          <ReferenceLine y={75} stroke="#22c55e" strokeDasharray="5 5" />
          <ReferenceLine y={50} stroke="#f97316" strokeDasharray="5 5" />
          
          <Line 
            type="monotone" 
            dataKey="altseasonIndex" 
            stroke="#10b981" 
            strokeWidth={2}
            name="Altseason Index"
            dot={{ r: 3 }}
          />
          <Line 
            type="monotone" 
            dataKey="btcDominance" 
            stroke="#f7931a" 
            strokeWidth={2}
            name="Bitcoin Dominance"
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
      
      <div className="flex justify-between mt-4 text-xs text-muted-foreground">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>Altseason Index</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
          <span>Bitcoin Dominance</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 border-2 border-green-500 rounded-full"></div>
          <span>Altseason Threshold (75)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 border-2 border-orange-500 rounded-full"></div>
          <span>Neutral (50)</span>
        </div>
      </div>
    </div>
  );
}