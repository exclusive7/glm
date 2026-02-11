'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';

interface RsiStrategySuggestionsProps {
  averageRsi: number;
}

export function RsiStrategySuggestions({ averageRsi }: RsiStrategySuggestionsProps) {
  const getRsiStrategy = () => {
    if (averageRsi > 70) {
      return {
        title: "Overbought Market Strategy",
        description: "The market is showing overbought conditions across most assets.",
        color: "text-red-600",
        badge: "Overbought",
        badgeColor: "destructive",
        strategies: [
          {
            title: "Profit Taking",
            description: "Consider taking partial profits on positions that have performed well.",
            action: "Sell 25-50% of positions that have gained >20%"
          },
          {
            title: "Stop Loss Tightening",
            description: "Tighten stop-losses to protect gains in case of a market reversal.",
            action: "Move stop-losses to breakeven or 5-10% below current price"
          },
          {
            title: "Reduce Exposure",
            description: "Reduce overall market exposure and increase cash or stablecoin allocation.",
            action: "Increase cash/stablecoins to 20-30% of portfolio"
          },
          {
            title: "Quality Focus",
            description: "Focus on high-quality projects with strong fundamentals that may be less affected by market corrections.",
            action: "Prioritize top 20 coins by market cap with strong technology"
          }
        ],
        riskLevel: "High",
        riskValue: 80
      };
    } else if (averageRsi < 30) {
      return {
        title: "Oversold Market Strategy",
        description: "The market is showing oversold conditions across most assets.",
        color: "text-green-600",
        badge: "Oversold",
        badgeColor: "default",
        strategies: [
          {
            title: "Accumulation Phase",
            description: "Begin gradually accumulating quality assets at discounted prices.",
            action: "Dollar-cost average into top 10-20 coins over 4-6 weeks"
          },
          {
            title: "Swing Trading Entries",
            description: "Look for swing trading opportunities on oversold coins with strong fundamentals.",
            action: "Target 10-20% gains over 2-4 week periods"
          },
          {
            title: "Diversification",
            description: "Use this opportunity to diversify into different sectors and market caps.",
            action: "Allocate across large, mid, and small-cap coins in different sectors"
          },
          {
            title: "Patience Approach",
            description: "Be patient as markets can remain oversold for extended periods during bear markets.",
            action: "Avoid going all-in at once; space out entries over time"
          }
        ],
        riskLevel: "Medium",
        riskValue: 40
      };
    } else {
      return {
        title: "Balanced Market Strategy",
        description: "The market is showing balanced RSI conditions with no clear directional bias.",
        color: "text-yellow-600",
        badge: "Neutral",
        badgeColor: "outline",
        strategies: [
          {
            title: "Selective Approach",
            description: "Be selective with entries and focus on individual coin analysis rather than market-wide trends.",
            action: "Perform individual technical and fundamental analysis for each entry"
          },
          {
            title: "Normal Risk Management",
            description: "Maintain normal risk management practices with standard position sizes and stop-losses.",
            action: "Use 2-3% position sizes with 10-15% stop-losses"
          },
          {
            title: "Sector Rotation",
            description: "Look for sector rotation opportunities as different sectors may outperform at different times.",
            action: "Monitor sector performance and rotate capital accordingly"
          },
          {
            title: "Balanced Portfolio",
            description: "Maintain a balanced portfolio with exposure to different market caps and sectors.",
            action: "Keep 60% large-cap, 30% mid-cap, 10% small-cap allocation"
          }
        ],
        riskLevel: "Medium",
        riskValue: 50
      };
    }
  };

  const strategy = getRsiStrategy();

  const getMarketPhaseDescription = () => {
    if (averageRsi > 70) {
      return "The market is in overbought territory, with most assets showing strong upward momentum. This often precedes market corrections or consolidations.";
    } else if (averageRsi < 30) {
      return "The market is in oversold territory, with most assets showing downward momentum. This often precedes market rebounds or reversals.";
    } else {
      return "The market is in neutral territory, with mixed momentum across different assets. This requires a more selective approach to trading.";
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-medium flex items-center">
          <BarChart3 className="h-5 w-5 mr-2" />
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
          <Badge variant={strategy.badgeColor as any}>
            {strategy.badge}
          </Badge>
        </div>
        <Progress value={strategy.riskValue} className="h-2" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {strategy.strategies.map((item, index) => (
          <Card key={index}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {item.description}
              </p>
              <div className="p-3 bg-muted/50 rounded-md">
                <h5 className="text-sm font-medium mb-1">Suggested Action</h5>
                <p className="text-xs text-muted-foreground">
                  {item.action}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Additional Considerations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Divergence Watch</h4>
              <p className="text-xs text-muted-foreground">
                Watch for RSI divergence where price makes new highs but RSI doesn't (bearish) or price makes new lows but RSI doesn't (bullish). These can be powerful reversal signals.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Timeframe Considerations</h4>
              <p className="text-xs text-muted-foreground">
                RSI signals are more reliable on longer timeframes (daily, weekly). Be cautious with RSI signals on very short timeframes (under 1 hour) as they can be noisy.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Market Context</h4>
              <p className="text-xs text-muted-foreground">
                Consider the broader market context, including news, events, and overall market sentiment. RSI should be used in conjunction with other analysis tools.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Volume Confirmation</h4>
              <p className="text-xs text-muted-foreground">
                Look for volume confirmation of RSI signals. A divergence with increasing volume is more significant than one with decreasing volume.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4" />
        <span>
          RSI is a momentum indicator, not a timing tool. It can remain overbought or oversold for extended periods during strong trends. Always use RSI in conjunction with other analysis tools and proper risk management.
        </span>
      </div>
    </div>
  );
}