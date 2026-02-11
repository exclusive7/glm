'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bot, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Settings, 
  Play, 
  Pause,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface GlobalSettings {
  paperTrading: boolean;
  tradeTopNEnabled: boolean;
  tradeTopN: number;
  defaultAllocation: number;
  maxOpenPositions: number;
  riskPerTrade: number;
}

interface PerformanceData {
  period: string;
  value: number;
}

export function GlobalTradingControl() {
  const [settings, setSettings] = useState<GlobalSettings>({
    paperTrading: true,
    tradeTopNEnabled: false,
    tradeTopN: 20,
    defaultAllocation: 10000,
    maxOpenPositions: 5,
    riskPerTrade: 2
  });
  const [activeTrades, setActiveTrades] = useState(0);
  const [totalValue, setTotalValue] = useState(0);
  const [totalPnL, setTotalPnL] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Mock performance data
  const performanceData: PerformanceData[] = [
    { period: '24h', value: 2.5 },
    { period: '7d', value: 8.3 },
    { period: '30d', value: 15.7 },
    { period: '90d', value: 24.2 },
  ];

  useEffect(() => {
    fetchGlobalSettings();
    fetchPerformanceData();
  }, []);

  const fetchGlobalSettings = async () => {
    try {
      const response = await fetch('/api/settings/global');
      const data = await response.json();
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Error fetching global settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPerformanceData = async () => {
    try {
      const response = await fetch('/api/trades');
      const data = await response.json();
      
      // Calculate performance metrics from trades
      const trades = data.trades || [];
      const closedTrades = trades.filter((trade: any) => trade.status === 'CLOSED');
      const openTrades = trades.filter((trade: any) => trade.status === 'OPEN');
      
      setActiveTrades(openTrades.length);
      
      const totalPnL = closedTrades.reduce((sum: number, trade: any) => 
        sum + (trade.pnl || 0), 0
      );
      setTotalPnL(totalPnL);
      
      // Mock current value calculation
      setTotalValue(settings.defaultAllocation + totalPnL);
    } catch (error) {
      console.error('Error fetching performance data:', error);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      const response = await fetch('/api/settings/global', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });
      
      if (response.ok) {
        // Show success message
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (value: number): string => {
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatPercent = (value: number): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const handleToggleAutoTrading = () => {
    setSettings(prev => ({ ...prev, tradeTopNEnabled: !prev.tradeTopNEnabled }));
  };

  const handleStartTrading = () => {
    setSettings(prev => ({ ...prev, tradeTopNEnabled: true }));
  };

  const handleStopTrading = () => {
    setSettings(prev => ({ ...prev, tradeTopNEnabled: false }));
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Loading...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Bot className="h-5 w-5 mr-2" />
          Global Auto-Trading Control
        </CardTitle>
        <CardDescription>
          Configure automated trading across multiple cryptocurrencies
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="settings" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>
          
          <TabsContent value="settings" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-trading">Auto-Trading</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable automated trading for selected cryptocurrencies
                  </p>
                </div>
                <Switch 
                  id="auto-trading" 
                  checked={settings.tradeTopNEnabled}
                  onCheckedChange={handleToggleAutoTrading}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="top-n">Trade Top N Coins</Label>
                <Select 
                  value={settings.tradeTopN.toString()} 
                  onValueChange={(value) => 
                    setSettings(prev => ({ ...prev, tradeTopN: parseInt(value) }))
                  }
                >
                  <SelectTrigger id="top-n">
                    <SelectValue placeholder="Select number of coins" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">Top 10</SelectItem>
                    <SelectItem value="20">Top 20</SelectItem>
                    <SelectItem value="50">Top 50</SelectItem>
                    <SelectItem value="100">Top 100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="allocation">Default Allocation ($)</Label>
                <Input
                  id="allocation"
                  type="number"
                  value={settings.defaultAllocation}
                  onChange={(e) => 
                    setSettings(prev => ({ ...prev, defaultAllocation: Number(e.target.value) }))
                  }
                />
              </div>
              
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Status</span>
                  <Badge variant={settings.tradeTopNEnabled ? "default" : "secondary"}>
                    {settings.tradeTopNEnabled ? "Active" : "Inactive"}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Active Trades</p>
                    <p className="text-2xl font-bold">{activeTrades}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Current Value</p>
                    <p className="text-2xl font-bold">{formatCurrency(totalValue)}</p>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  {settings.tradeTopNEnabled ? (
                    <Button onClick={handleStopTrading} variant="destructive" className="flex-1">
                      <Pause className="h-4 w-4 mr-2" />
                      Stop Trading
                    </Button>
                  ) : (
                    <Button onClick={handleStartTrading} className="flex-1">
                      <Play className="h-4 w-4 mr-2" />
                      Start Trading
                    </Button>
                  )}
                  <Button 
                    onClick={saveSettings} 
                    disabled={saving}
                    variant="outline" 
                    className="flex-1"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    {saving ? 'Saving...' : 'Save Settings'}
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="performance" className="space-y-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total P/L</p>
                  <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {formatCurrency(totalPnL)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">ROI</p>
                  <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {formatPercent((totalPnL / settings.defaultAllocation) * 100)}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Performance by Period</h4>
                <div className="space-y-3">
                  {performanceData.map((item) => (
                    <div key={item.period} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{item.period}</span>
                        <span className={item.value >= 0 ? 'text-green-500' : 'text-red-500'}>
                          {formatPercent(item.value)}
                        </span>
                      </div>
                      <Progress value={Math.max(0, Math.min(100, 50 + item.value * 2))} className="h-2" />
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Past performance is not indicative of future results.</span>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}