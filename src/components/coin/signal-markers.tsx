'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface Signal {
  id: string;
  type: 'BUY' | 'SELL';
  strength: number;
  price: number;
  reason?: string;
  createdAt: string;
  isExecuted: boolean;
}

interface SignalMarkersProps {
  signals: Signal[];
}

export function SignalMarkers({ signals }: SignalMarkersProps) {
  const formatCurrency = (value: number): string => {
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStrengthColor = (strength: number): string => {
    if (strength >= 80) return 'bg-green-600';
    if (strength >= 60) return 'bg-green-500';
    if (strength >= 40) return 'bg-yellow-500';
    if (strength >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getStrengthLabel = (strength: number): string => {
    if (strength >= 80) return 'Very Strong';
    if (strength >= 60) return 'Strong';
    if (strength >= 40) return 'Moderate';
    if (strength >= 20) return 'Weak';
    return 'Very Weak';
  };

  if (signals.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No trading signals available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {signals.slice(0, 5).map((signal) => (
        <Card key={signal.id} className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={signal.type === 'BUY' ? 'default' : 'destructive'}
                  className="flex items-center space-x-1"
                >
                  {signal.type === 'BUY' ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  <span>{signal.type}</span>
                </Badge>
                
                <Badge variant="outline" className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${getStrengthColor(signal.strength)}`}></div>
                  <span>{getStrengthLabel(signal.strength)}</span>
                </Badge>
                
                {signal.isExecuted ? (
                  <Badge variant="outline" className="flex items-center space-x-1 text-green-600">
                    <CheckCircle className="h-3 w-3" />
                    <span>Executed</span>
                  </Badge>
                ) : (
                  <Badge variant="outline" className="flex items-center space-x-1 text-orange-600">
                    <Clock className="h-3 w-3" />
                    <span>Pending</span>
                  </Badge>
                )}
              </div>
              
              <div className="text-sm text-muted-foreground">
                {formatDate(signal.createdAt)}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">
                  Price: {formatCurrency(signal.price)}
                </div>
                {signal.reason && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {signal.reason}
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-1">
                <div className="text-sm text-muted-foreground">Strength:</div>
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-1 ${getStrengthColor(signal.strength)}`}></div>
                  <div className="text-sm font-medium">{signal.strength}%</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      
      {signals.length > 5 && (
        <div className="text-center">
          <Button variant="outline" size="sm">
            View All Signals ({signals.length})
          </Button>
        </div>
      )}
    </div>
  );
}