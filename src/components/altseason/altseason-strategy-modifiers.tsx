'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, TrendingUp, TrendingDown, Bitcoin, Zap } from 'lucide-react';

interface AltseasonStrategyModifiersProps {
  altseasonIndex: number;
  btcDominance: number;
}

export function AltseasonStrategyModifiers({ altseasonIndex, btcDominance }: AltseasonStrategyModifiersProps) {
  const isAltseason = altseasonIndex > 75;
  const isBitcoinSeason = btcDominance > 60;

  const getAltseasonStrategy = () => {
    if (altseasonIndex > 75) {
      return {
        title: "Altcoin Season Strategy",
        description: "Focus on diversifying into quality altcoins across different market caps and sectors.",
        recommendations: [
          "Increase allocation to mid and large-cap altcoins with strong fundamentals",
          "Consider sector rotation (DeFi, Gaming, NFTs, etc.) as different sectors lead at different times",
          "Use tighter stop-losses as altcoins can be more volatile",
          "Take partial profits on strong runners to lock in gains",
          "Watch for ETH/BTC ratio as a leading indicator of altcoin strength"
        ],
        riskLevel: "High",
        riskColor: "text-orange-600"
      };
    } else {
      return {
        title: "Bitcoin Season Strategy",
        description: "Focus on Bitcoin and Ethereum while waiting for altcoin opportunities.",
        recommendations: [
          "Allocate primarily to BTC and ETH for stability",
          "Reduce exposure to small-cap altcoins which tend to underperform",
          "Use this time to research quality altcoins for the next altseason",
          "Consider stablecoin yields while waiting for better opportunities",
          "Monitor BTC dominance for signs of a trend reversal"
        ],
        riskLevel: "Low",
        riskColor: "text-green-600"
      };
    }
  };

  const strategy = getAltseasonStrategy();

  const getMarketPhaseDescription = () => {
    if (isAltseason) {
      return "The market is in altcoin season, with altcoins significantly outperforming Bitcoin. This is typically a high-risk, high-reward environment.";
    } else if (isBitcoinSeason) {
      return "The market is in Bitcoin season, with Bitcoin outperforming most altcoins. This is typically a lower-risk environment focused on the market leader.";
    } else {
      return "The market is in a transitional phase, with no clear dominance between Bitcoin and altcoins. This requires a balanced approach.";
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-medium flex items-center">
          {isAltseason ? (
            <Zap className="h-5 w-5 mr-2 text-green-500" />
          ) : (
            <Bitcoin className="h-5 w-5 mr-2 text-orange-500" />
          )}
          {strategy.title}
        </h3>
        <p className="text-sm text-muted-foreground">
          {strategy.description}
        </p>
      </div>
      
      <div className="p-4 bg-muted/50 rounded-md">
        <h4 className="font-medium mb-2">Current Market Phase</h4>
        <p className="text-sm text-muted-foreground mb-3">
          {getMarketPhaseDescription()}
        </p>
        
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Risk Level</span>
          <Badge variant="outline" className={strategy.riskColor}>
            {strategy.riskLevel}
          </Badge>
        </div>
        <Progress 
          value={isAltseason ? 80 : 30} 
          className="h-2" 
        />
      </div>
      
      <div className="space-y-3">
        <h4 className="font-medium">Strategy Recommendations</h4>
        <ul className="space-y-2">
          {strategy.recommendations.map((recommendation, index) => (
            <li key={index} className="flex items-start space-x-2 text-sm text-muted-foreground">
              <span className="text-primary mt-0.5">•</span>
              <span>{recommendation}</span>
            </li>
          ))}
        </ul>
      </div>
      
      <div className="space-y-3">
        <h4 className="font-medium">Trading Approach</h4>
        <div className="grid grid-cols-1 gap-3">
          <div className="p-3 border rounded-md">
            <h5 className="text-sm font-medium mb-1">Entry Strategy</h5>
            <p className="text-xs text-muted-foreground">
              {isAltseason
                ? "Look for breakout patterns and sector rotation. Consider dollar-cost averaging into strong performers."
                : "Wait for clear breakouts or accumulation patterns. Focus on quality over quantity."
              }
            </p>
          </div>
          
          <div className="p-3 border rounded-md">
            <h5 className="text-sm font-medium mb-1">Risk Management</h5>
            <p className="text-xs text-muted-foreground">
              {isAltseason
                ? "Use tighter stop-losses (5-10%) and take profits at key resistance levels. Avoid FOMO chasing."
                : "Use wider stop-losses (10-15%) and focus on capital preservation. Avoid catching falling knives."
              }
            </p>
          </div>
          
          <div className="p-3 border rounded-md">
            <h5 className="text-sm font-medium mb-1">Portfolio Allocation</h5>
            <p className="text-xs text-muted-foreground">
              {isAltseason
                ? "Consider 60% altcoins, 30% BTC/ETH, 10% stablecoins. Diversify across sectors and market caps."
                : "Consider 70% BTC/ETH, 20% top altcoins, 10% stablecoins. Focus on quality over quantity."
              }
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4" />
        <span>
          These strategies are general guidelines. Always conduct your own research and consider your risk tolerance before making investment decisions.
        </span>
      </div>
    </div>
  );
}