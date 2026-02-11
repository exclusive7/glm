'use client';

import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface FearGreedGaugeProps {
  value: number;
  label: string;
  color: string;
}

export function FearGreedGauge({ value, label, color }: FearGreedGaugeProps) {
  const getGaugeColor = (value: number): string => {
    if (value <= 25) return 'bg-red-500';
    if (value <= 45) return 'bg-orange-500';
    if (value <= 55) return 'bg-yellow-500';
    if (value <= 75) return 'bg-green-500';
    return 'bg-green-600';
  };

  const getTextColor = (value: number): string => {
    if (value <= 25) return 'text-red-600';
    if (value <= 45) return 'text-orange-500';
    if (value <= 55) return 'text-yellow-500';
    if (value <= 75) return 'text-green-500';
    return 'text-green-600';
  };

  const gaugeColor = getGaugeColor(value);
  const textColor = getTextColor(value);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative w-48 h-48">
        {/* Background circle */}
        <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
        
        {/* Progress circle */}
        <div className="absolute inset-0 rounded-full border-8 border-transparent border-t-current border-r-current transform -rotate-45"
             style={{
               borderColor: `transparent transparent currentColor currentColor`,
               color: `rgb(var(--${gaugeColor.replace('bg-', '')}))`,
               transform: `rotate(${45 + (value / 100) * 270}deg)`
             }}
        ></div>
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-4xl font-bold ${textColor}`}>{value}</div>
          <div className={`text-sm font-medium ${textColor}`}>{label}</div>
        </div>
      </div>
      
      <div className="w-full space-y-2">
        <div className="flex justify-between text-xs">
          <span>Extreme Fear</span>
          <span>Extreme Greed</span>
        </div>
        <div className="h-2 bg-gradient-to-r from-red-500 via-orange-500 via-yellow-500 via-green-500 to-green-600 rounded-full"></div>
        <div className="flex justify-between text-xs">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>
      
      <Badge variant="outline" className={color}>
        {label}
      </Badge>
    </div>
  );
}