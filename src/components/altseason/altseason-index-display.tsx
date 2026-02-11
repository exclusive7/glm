'use client';

import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Rocket, Bitcoin } from 'lucide-react';

interface AltseasonIndexDisplayProps {
  value: number;
  label: string;
  active: boolean;
}

export function AltseasonIndexDisplay({ value, label, active }: AltseasonIndexDisplayProps) {
  const getGaugeColor = (value: number): string => {
    if (value > 75) return 'bg-green-500';
    return 'bg-orange-500';
  };

  const getTextColor = (value: number): string => {
    if (value > 75) return 'text-green-600';
    return 'text-orange-600';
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
          <div className={`text-4xl font-bold ${textColor}`}>{value.toFixed(0)}</div>
          <div className={`text-sm font-medium ${textColor}`}>{label}</div>
        </div>
      </div>
      
      <div className="w-full space-y-2">
        <div className="flex justify-between text-xs">
          <span className="flex items-center">
            <Bitcoin className="h-3 w-3 mr-1" />
            Bitcoin Season
          </span>
          <span className="flex items-center">
            <Rocket className="h-3 w-3 mr-1" />
            Altcoin Season
          </span>
        </div>
        <div className="h-2 bg-gradient-to-r from-orange-500 to-green-500 rounded-full"></div>
        <div className="flex justify-between text-xs">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        {active ? (
          <Badge className="bg-green-100 text-green-800 flex items-center">
            <Rocket className="h-3 w-3 mr-1" />
            {label}
          </Badge>
        ) : (
          <Badge variant="outline" className="flex items-center">
            <Bitcoin className="h-3 w-3 mr-1" />
            {label}
          </Badge>
        )}
      </div>
    </div>
  );
}