'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, RefreshCw, Filter } from 'lucide-react';

interface Trade {
  id: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  total: number;
  status: string;
  createdAt: string;
  executedAt?: string;
  closedAt?: string;
  pnl?: number;
  coin?: {
    symbol: string;
    name: string;
    baseSymbol: string;
  };
}

interface TradeStats {
  totalTrades: number;
  winningTrades: number;
  totalPnL: number;
  winRate: number;
}

export default function TradesPage() {
  const router = useRouter();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [stats, setStats] = useState<TradeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  // Filters
  const [symbolFilter, setSymbolFilter] = useState<string>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<string>('7d');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchTrades = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (symbolFilter && symbolFilter !== 'all') {
        params.append('symbol', symbolFilter);
      }
      if (dateRangeFilter) {
        params.append('dateRange', dateRangeFilter);
      }
      if (statusFilter && statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      
      const response = await fetch(`/api/trades?${params.toString()}`);
      const data = await response.json();
      
      setTrades(data.trades || []);
      setStats(data.stats);
    } catch (error) {
      console.error('Error fetching trades:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!mounted) return;
    fetchTrades();
  }, [mounted, symbolFilter, dateRangeFilter, statusFilter]);

  const formatCurrency = (value: number | null | undefined): string => {
    if (value === null || value === undefined || isNaN(value)) return '$0.00';
    
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'EXECUTED': return 'default';
      case 'CLOSED': return 'secondary';
      case 'CANCELLED': return 'destructive';
      case 'FAILED': return 'destructive';
      default: return 'outline';
    }
  };

  const getPnLColor = (pnl: number | undefined) => {
    if (!pnl) return 'text-muted-foreground';
    return pnl >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getAvailableSymbols = () => {
    const symbols = [...new Set(trades.map(trade => trade.coin?.baseSymbol).filter(Boolean))];
    return symbols.sort();
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading trades data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trading History</h1>
          <p className="text-muted-foreground">
            Complete trade history and performance metrics
          </p>
        </div>
        <Button 
          onClick={fetchTrades} 
          disabled={refreshing}
          variant="outline"
          size="sm"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTrades}</div>
              <p className="text-xs text-muted-foreground">
                All time trades
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.winRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                {stats.winningTrades} winning trades
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getPnLColor(stats.totalPnL)}`}>
                {formatCurrency(stats.totalPnL)}
              </div>
              <p className="text-xs text-muted-foreground">
                Realized profit and loss
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Winning Trades</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.winningTrades}</div>
              <p className="text-xs text-muted-foreground">
                Profitable trades
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>
            Filter trades by symbol, date range, and status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2">Symbol</label>
              <Select value={symbolFilter} onValueChange={setSymbolFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All symbols" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Symbols</SelectItem>
                  {getAvailableSymbols().map(symbol => (
                    <SelectItem key={symbol} value={symbol}>
                      {symbol}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2">Date Range</label>
              <Select value={dateRangeFilter} onValueChange={setDateRangeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">Last 24 Hours</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="90d">Last 90 Days</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="EXECUTED">Executed</SelectItem>
                  <SelectItem value="CLOSED">Closed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="FAILED">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trades Table */}
      <Card>
        <CardHeader>
          <CardTitle>Trade History</CardTitle>
          <CardDescription>
            Detailed list of all trades
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-muted-foreground">Loading trades...</p>
            </div>
          ) : trades.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No trades found matching your criteria.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {trades.map((trade) => (
                <div key={trade.id} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center space-x-3">
                    <Badge variant={trade.type === 'BUY' ? 'default' : 'destructive'}>
                      {trade.type}
                    </Badge>
                    <div>
                      <div className="font-medium">
                        {trade.quantity} {trade.coin?.baseSymbol || 'Unknown'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        @ {formatCurrency(trade.price)}
                      </div>
                      <div className="text-sm">
                        Total: {formatCurrency(trade.total)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={getStatusColor(trade.status)} className="mb-2">
                      {trade.status}
                    </Badge>
                    {trade.pnl !== undefined && (
                      <div className={`font-medium ${getPnLColor(trade.pnl)}`}>
                        P&L: {formatCurrency(trade.pnl)}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">
                      {formatDate(trade.createdAt)}
                    </div>
                    {trade.executedAt && (
                      <div className="text-xs text-muted-foreground">
                        Executed: {formatDate(trade.executedAt)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {!loading && trades.length > 0 && (
        <div className="text-center py-4">
          <p className="text-sm text-muted-foreground">
            Showing {trades.length} trades
          </p>
        </div>
      )}
    </div>
  );
}