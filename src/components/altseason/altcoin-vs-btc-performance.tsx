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

interface AltcoinVsBtcPerformanceProps {
  coins: Coin[];
  altseasonIndex: number;
}

export function AltcoinVsBtcPerformance({ coins, altseasonIndex }: AltcoinVsBtcPerformanceProps) {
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

  // Generate mock performance data vs BTC
  const generatePerformanceData = () => {
    return coins.slice(0, 10).map(coin => {
      // Generate random performance vs BTC
      // In a real app, this would be calculated from actual price data
      const basePerformance = coin.change24h;
      const btcPerformance = 2.5; // Mock BTC performance
      let vsBtcPerformance = basePerformance - btcPerformance + (Math.random() * 10 - 5);
      
      // If in altseason, make more coins outperform BTC
      if (altseasonIndex > 75) {
        vsBtcPerformance = Math.abs(vsBtcPerformance) * (0.8 + Math.random() * 0.4);
      }
      
      return {
        ...coin,
        vsBtcPerformance: parseFloat(vsBtcPerformance.toFixed(2))
      };
    }).sort((a, b) => b.vsBtcPerformance - a.vsBtcPerformance);
  };

  const performanceData = generatePerformanceData();

  const handleCoinClick = (coinId: string) => {
    router.push(`/coins/${coinId}`);
  };

  const getPerformanceDescription = () => {
    if (altseasonIndex > 75) {
      return "These altcoins are showing the strongest performance against Bitcoin during the current altcoin season.";
    } else {
      return "These altcoins are showing the best relative performance against Bitcoin, even though we're in a Bitcoin-dominant market.";
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Top Altcoin Performers vs BTC</h3>
        <p className="text-sm text-muted-foreground">
          {getPerformanceDescription()}
        </p>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Coin</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">24h Change</TableHead>
              <TableHead className="text-right">vs BTC (90d)</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {performanceData.map((coin) => (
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
                  <div className="flex items-center justify-end space-x-1">
                    {coin.vsBtcPerformance >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span className={coin.vsBtcPerformance >= 0 ? 'text-green-500' : 'text-red-500'}>
                      {formatPercent(coin.vsBtcPerformance)}
                    </span>
                  </div>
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
          <h4 className="text-sm font-medium">Performance Analysis</h4>
          <p className="text-xs text-muted-foreground">
            {altseasonIndex > 75
              ? "During altcoin season, we typically see broad outperformance of altcoins against Bitcoin. This creates opportunities for diversification beyond BTC."
              : "During Bitcoin season, even the best-performing altcoins may struggle against BTC. Consider focusing on the strongest projects with solid fundamentals."
            }
          </p>
          <p className="text-xs text-muted-foreground">
            The 90-day performance against Bitcoin helps identify which altcoins are truly gaining value relative to the market leader, regardless of overall market direction.
          </p>
        </div>
      </div>
    </div>
  );
}