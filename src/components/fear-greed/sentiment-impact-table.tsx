'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp, TrendingDown, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';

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

interface SentimentImpactTableProps {
  coins: Coin[];
  fearGreedIndex: number;
}

export function SentimentImpactTable({ coins, fearGreedIndex }: SentimentImpactTableProps) {
  const router = useRouter();
  
  const formatCurrency = (value: number): string => {
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatPercent = (value: number): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  // Sort coins based on their 24h change
  const sortedCoins = [...coins].sort((a, b) => a.change24h - b.change24h);
  
  // Get top performers and underperformers based on sentiment
  let impactedCoins = [];
  
  if (fearGreedIndex < 30) {
    // Extreme Fear - highlight coins that have dropped the most (potential rebounds)
    impactedCoins = sortedCoins.slice(0, 5);
  } else if (fearGreedIndex > 70) {
    // Extreme Greed - highlight coins that have gained the most (potential corrections)
    impactedCoins = sortedCoins.slice(-5).reverse();
  } else {
    // Neutral - show a mix of top performers and underperformers
    impactedCoins = [
      ...sortedCoins.slice(0, 3),
      ...sortedCoins.slice(-3).reverse()
    ];
  }

  const handleCoinClick = (coinId: string) => {
    router.push(`/coins/${coinId}`);
  };

  const getSentimentDescription = () => {
    if (fearGreedIndex < 30) {
      return "These coins have seen the largest declines during the current fear phase, potentially indicating oversold conditions.";
    } else if (fearGreedIndex > 70) {
      return "These coins have seen the largest gains during the current greed phase, potentially indicating overbought conditions.";
    } else {
      return "These coins are showing notable performance in the current market sentiment.";
    }
  };

  const getSentimentTitle = () => {
    if (fearGreedIndex < 30) {
      return "Most Oversold Coins";
    } else if (fearGreedIndex > 70) {
      return "Top Gainers";
    } else {
      return "Notable Performers";
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">{getSentimentTitle()}</h3>
        <p className="text-sm text-muted-foreground">
          {getSentimentDescription()}
        </p>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Coin</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">24h Change</TableHead>
              <TableHead className="text-right">Market Cap</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {impactedCoins.map((coin) => (
              <TableRow key={coin.id} className="cursor-pointer hover:bg-muted/50">
                <TableCell>
                  <div className="flex items-center space-x-2">
                    {coin.icon && (
                      <img 
                        src={coin.icon} 
                        alt={coin.name} 
                        className="h-6 w-6 rounded-full"
                      />
                    )}
                    <div>
                      <div className="font-medium">{coin.name}</div>
                      <div className="text-sm text-muted-foreground">{coin.symbol}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(coin.currentPrice)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end space-x-1">
                    {coin.change24h >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span className={coin.change24h >= 0 ? 'text-green-500' : 'text-red-500'}>
                      {formatPercent(coin.change24h)}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(coin.marketCap)}
                </TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleCoinClick(coin.id)}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <div className="pt-4 border-t">
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Sentiment Analysis</h4>
          <p className="text-xs text-muted-foreground">
            {fearGreedIndex < 30
              ? "During extreme fear, markets often oversell and present buying opportunities in fundamentally strong projects that have been unfairly punished."
              : fearGreedIndex > 70
              ? "During extreme greed, markets often overheat and present opportunities to take profits or prepare for potential corrections."
              : "In neutral markets, focus on individual coin fundamentals and technical analysis rather than broad sentiment."
            }
          </p>
        </div>
      </div>
    </div>
  );
}