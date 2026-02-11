'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface SignalConfidenceModifierProps {
  fearGreedIndex: number;
}

export function SignalConfidenceModifier({ fearGreedIndex }: SignalConfidenceModifierProps) {
  const getSentimentLabel = (value: number): { label: string; color: string } => {
    if (value <= 25) return { label: 'Extreme Fear', color: 'text-red-600' };
    if (value <= 45) return { label: 'Fear', color: 'text-orange-500' };
    if (value <= 55) return { label: 'Neutral', color: 'text-yellow-500' };
    if (value <= 75) return { label: 'Greed', color: 'text-green-500' };
    return { label: 'Extreme Greed', color: 'text-green-600' };
  };

  const sentiment = getSentimentLabel(fearGreedIndex);

  // Determine signal confidence modifier based on sentiment
  const getSignalModifier = () => {
    if (fearGreedIndex < 30) {
      return {
        buyModifier: 25,
        sellModifier: -15,
        description: "Increased confidence in buy signals during extreme fear, as markets may be oversold."
      };
    } else if (fearGreedIndex < 45) {
      return {
        buyModifier: 10,
        sellModifier: -5,
        description: "Slightly increased confidence in buy signals during fear, as markets may be undervalued."
      };
    } else if (fearGreedIndex < 55) {
      return {
        buyModifier: 0,
        sellModifier: 0,
        description: "Neutral sentiment with no significant adjustment to signal confidence."
      };
    } else if (fearGreedIndex < 75) {
      return {
        buyModifier: -5,
        sellModifier: 10,
        description: "Slightly decreased confidence in buy signals during greed, as markets may be overvalued."
      };
    } else {
      return {
        buyModifier: -15,
        sellModifier: 25,
        description: "Decreased confidence in buy signals during extreme greed, as markets may be overbought."
      };
    }
  };

  const signalModifier = getSignalModifier();

  const getModifierColor = (value: number) => {
    if (value > 0) return 'text-green-600';
    if (value < 0) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getModifierBadge = (value: number) => {
    if (value > 0) return <Badge className="bg-green-100 text-green-800">+{value}%</Badge>;
    if (value < 0) return <Badge variant="destructive">{value}%</Badge>;
    return <Badge variant="outline">0%</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-medium">Current Sentiment</h3>
          <Badge variant="outline" className={sentiment.color}>
            {sentiment.label}
          </Badge>
        </div>
        <div className="text-2xl font-bold">{fearGreedIndex}</div>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Buy Signal Confidence</span>
            </div>
            {getModifierBadge(signalModifier.buyModifier)}
          </div>
          <Progress 
            value={50 + signalModifier.buyModifier} 
            className="h-2" 
          />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium">Sell Signal Confidence</span>
            </div>
            {getModifierBadge(signalModifier.sellModifier)}
          </div>
          <Progress 
            value={50 + signalModifier.sellModifier} 
            className="h-2" 
          />
        </div>
      </div>
      
      <div className="p-4 bg-muted/50 rounded-md">
        <h4 className="font-medium mb-2">How Sentiment Affects Trading</h4>
        <p className="text-sm text-muted-foreground mb-3">
          {signalModifier.description}
        </p>
        
        <div className="space-y-2">
          <h5 className="text-sm font-medium">Strategy Implications:</h5>
          <ul className="text-xs text-muted-foreground space-y-1">
            {fearGreedIndex < 30 ? (
              <>
                <li>• Consider more aggressive buying on strong technical signals</li>
                <li>• Be prepared for potential volatility reversals</li>
                <li>• Focus on fundamentally strong projects at discounted prices</li>
              </>
            ) : fearGreedIndex > 70 ? (
              <>
                <li>• Exercise caution with new buy positions</li>
                <li>• Consider taking partial profits on existing positions</li>
                <li>• Tighten stop-losses to protect gains</li>
              </>
            ) : (
              <>
                <li>• Follow standard technical analysis without sentiment bias</li>
                <li>• Maintain balanced risk management</li>
                <li>• Focus on individual coin fundamentals and technicals</li>
              </>
            )}
          </ul>
        </div>
      </div>
      
      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4" />
        <span>
          These modifiers are automatically applied to trading signals to account for market sentiment.
          They help avoid buying during euphoria and selling during panic.
        </span>
      </div>
    </div>
  );
}