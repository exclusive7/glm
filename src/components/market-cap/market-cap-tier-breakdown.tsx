'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ExternalLink } from 'lucide-react';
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

interface MarketCapTierBreakdownProps {
  coins: Coin[];
  totalMarketCap: number;
}

export function MarketCapTierBreakdown({ coins, totalMarketCap }: MarketCapTierBreakdownProps) {
  const router = useRouter();
  
  const formatCurrency = (value: number): string => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatPercent = (value: number): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  // Categorize coins by market cap tier
  const largeCapCoins = coins.filter(coin => coin.marketCap > 10e9); // > $10B
  const midCapCoins = coins.filter(coin => coin.marketCap >= 1e9 && coin.marketCap <= 10e9); // $1B - $10B
  const smallCapCoins = coins.filter(coin => coin.marketCap < 1e9); // < $1B

  // Calculate totals for each tier
  const largeCapTotal = largeCapCoins.reduce((sum, coin) => sum + coin.marketCap, 0);
  const midCapTotal = midCapCoins.reduce((sum, coin) => sum + coin.marketCap, 0);
  const smallCapTotal = smallCapCoins.reduce((sum, coin) => sum + coin.marketCap, 0);

  const largeCapPercent = (largeCapTotal / totalMarketCap) * 100;
  const midCapPercent = (midCapTotal / totalMarketCap) * 100;
  const smallCapPercent = (smallCapTotal / totalMarketCap) * 100;

  const handleCoinClick = (coinId: string) => {
    router.push(`/coins/${coinId}`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Large-Cap</CardTitle>
            <CardDescription>
              &gt; $10B Market Cap
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Count</span>
                <span className="font-medium">{largeCapCoins.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Total Cap</span>
                <span className="font-medium">{formatCurrency(largeCapTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Market Share</span>
                <span className="font-medium">{largeCapPercent.toFixed(1)}%</span>
              </div>
              <Progress value={largeCapPercent} className="h-2" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Mid-Cap</CardTitle>
            <CardDescription>
              $1B - $10B Market Cap
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Count</span>
                <span className="font-medium">{midCapCoins.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Total Cap</span>
                <span className="font-medium">{formatCurrency(midCapTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Market Share</span>
                <span className="font-medium">{midCapPercent.toFixed(1)}%</span>
              </div>
              <Progress value={midCapPercent} className="h-2" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Small-Cap</CardTitle>
            <CardDescription>
              &lt; $1B Market Cap
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Count</span>
                <span className="font-medium">{smallCapCoins.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Total Cap</span>
                <span className="font-medium">{formatCurrency(smallCapTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Market Share</span>
                <span className="font-medium">{smallCapPercent.toFixed(1)}%</span>
              </div>
              <Progress value={smallCapPercent} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Top Coins by Tier</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Large-Cap Leaders</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Coin</TableHead>
                    <TableHead className="text-xs text-right">Market Cap</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {largeCapCoins.slice(0, 5).map((coin) => (
                    <TableRow key={coin.id} className="cursor-pointer hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {coin.icon && (
                            <img 
                              src={coin.icon} 
                              alt={coin.name} 
                              className="h-4 w-4 rounded-full"
                            />
                          )}
                          <div>
                            <div className="text-xs font-medium">{coin.symbol}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        {formatCurrency(coin.marketCap)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Mid-Cap Leaders</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Coin</TableHead>
                    <TableHead className="text-xs text-right">Market Cap</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {midCapCoins.slice(0, 5).map((coin) => (
                    <TableRow key={coin.id} className="cursor-pointer hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {coin.icon && (
                            <img 
                              src={coin.icon} 
                              alt={coin.name} 
                              className="h-4 w-4 rounded-full"
                            />
                          )}
                          <div>
                            <div className="text-xs font-medium">{coin.symbol}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        {formatCurrency(coin.marketCap)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Small-Cap Leaders</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Coin</TableHead>
                    <TableHead className="text-xs text-right">Market Cap</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {smallCapCoins.slice(0, 5).map((coin) => (
                    <TableRow key={coin.id} className="cursor-pointer hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {coin.icon && (
                            <img 
                              src={coin.icon} 
                              alt={coin.name} 
                              className="h-4 w-4 rounded-full"
                            />
                          )}
                          <div>
                            <div className="text-xs font-medium">{coin.symbol}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        {formatCurrency(coin.marketCap)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Market Cap Distribution Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Large-Cap Analysis</h4>
              <p className="text-xs text-muted-foreground">
                {largeCapPercent > 80
                  ? "Large-cap coins dominate the market, indicating a concentration of value in established projects."
                  : largeCapPercent > 60
                  ? "Large-cap coins represent a significant portion of the market, providing stability to the overall market."
                  : "Large-cap coins have a smaller share of the market, indicating value is distributed across more projects."
                }
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Mid-Cap Analysis</h4>
              <p className="text-xs text-muted-foreground">
                {midCapPercent > 20
                  ? "Mid-cap coins have a significant presence, indicating a healthy ecosystem of established but not dominant projects."
                  : midCapPercent > 10
                  ? "Mid-cap coins have a moderate presence, providing a balance between large and small projects."
                  : "Mid-cap coins have a smaller presence, indicating a more polarized market between large and small caps."
                }
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Small-Cap Analysis</h4>
              <p className="text-xs text-muted-foreground">
                {smallCapPercent > 20
                  ? "Small-cap coins have a significant presence, indicating high investor interest in emerging projects."
                  : smallCapPercent > 10
                  ? "Small-cap coins have a moderate presence, providing opportunities for higher-risk investments."
                  : "Small-cap coins have a smaller presence, indicating investor preference for more established projects."
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}