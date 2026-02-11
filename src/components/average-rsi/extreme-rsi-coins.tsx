'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, ExternalLink, AlertTriangle } from 'lucide-react';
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

interface ExtremeRsiCoinsProps {
  coins: Coin[];
  averageRsi: number;
}

export function ExtremeRsiCoins({ coins, averageRsi }: ExtremeRsiCoinsProps) {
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

  // Generate mock RSI values for coins
  const generateRsiData = () => {
    return coins.slice(0, 20).map(coin => {
      // Generate random RSI values with some logic
      let rsi;
      
      // Make some coins overbought and some oversold
      if (Math.random() > 0.7) {
        // 30% chance of extreme RSI
        rsi = Math.random() > 0.5 ? 
          75 + Math.random() * 25 : // Overbought
          5 + Math.random() * 25;   // Oversold
      } else {
        // Normal RSI range
        rsi = 30 + Math.random() * 40;
      }
      
      return {
        ...coin,
        rsi: parseFloat(rsi.toFixed(1))
      };
    });
  };

  const coinsWithRsi = generateRsiData();
  
  // Get overbought and oversold coins
  const overboughtCoins = coinsWithRsi
    .filter(coin => coin.rsi > 70)
    .sort((a, b) => b.rsi - a.rsi)
    .slice(0, 5);
    
  const oversoldCoins = coinsWithRsi
    .filter(coin => coin.rsi < 30)
    .sort((a, b) => a.rsi - b.rsi)
    .slice(0, 5);

  const handleCoinClick = (coinId: string) => {
    router.push(`/coins/${coinId}`);
  };

  const getRsiColor = (rsi: number) => {
    if (rsi > 70) return 'text-red-600';
    if (rsi < 30) return 'text-green-600';
    return 'text-yellow-600';
  };

  const getRsiBadge = (rsi: number) => {
    if (rsi > 80) return <Badge variant="destructive">Very Overbought</Badge>;
    if (rsi > 70) return <Badge variant="destructive">Overbought</Badge>;
    if (rsi < 20) return <Badge className="bg-green-100 text-green-800">Very Oversold</Badge>;
    if (rsi < 30) return <Badge className="bg-green-100 text-green-800">Oversold</Badge>;
    return <Badge variant="outline">Neutral</Badge>;
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overbought" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overbought">Overbought Coins</TabsTrigger>
          <TabsTrigger value="oversold">Oversold Coins</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overbought" className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg font-medium">Most Overbought Coins</h3>
            <p className="text-sm text-muted-foreground">
              Coins with RSI above 70, indicating they may be overextended and due for a pullback
            </p>
          </div>
          
          {overboughtCoins.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Coin</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">24h Change</TableHead>
                    <TableHead className="text-right">RSI</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {overboughtCoins.map((coin) => (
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
                          <span className={`font-medium ${getRsiColor(coin.rsi)}`}>
                            {coin.rsi}
                          </span>
                          {getRsiBadge(coin.rsi)}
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
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No coins are currently overbought</p>
            </div>
          )}
          
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-red-800">Overbought Analysis</h4>
                <p className="text-xs text-red-700 mt-1">
                  Overbought conditions (RSI &gt; 70) suggest that a coin may be overextended and due for a pullback. Consider taking profits or waiting for a better entry point. However, strong coins can remain overbought for extended periods during bull markets.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="oversold" className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg font-medium">Most Oversold Coins</h3>
            <p className="text-sm text-muted-foreground">
              Coins with RSI below 30, indicating they may be oversold and due for a rebound
            </p>
          </div>
          
          {oversoldCoins.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Coin</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">24h Change</TableHead>
                    <TableHead className="text-right">RSI</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {oversoldCoins.map((coin) => (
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
                          <span className={`font-medium ${getRsiColor(coin.rsi)}`}>
                            {coin.rsi}
                          </span>
                          {getRsiBadge(coin.rsi)}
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
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No coins are currently oversold</p>
            </div>
          )}
          
          <div className="p-4 bg-green-50 border border-green-200 rounded-md">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-green-800">Oversold Analysis</h4>
                <p className="text-xs text-green-700 mt-1">
                  Oversold conditions (RSI &lt; 30) suggest that a coin may be undervalued and due for a rebound. This can present buying opportunities in fundamentally strong projects. However, coins can remain oversold for extended periods during bear markets or if there are fundamental issues.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}