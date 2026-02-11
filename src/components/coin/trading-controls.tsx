'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Bot, 
  DollarSign, 
  Settings, 
  Play, 
  Pause,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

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

interface TradingControlsProps {
  coin: Coin;
  autoTradingEnabled: boolean;
  allocation: string;
  strategy: string;
  onToggleAutoTrading: () => void;
  onAllocationChange: (value: string) => void;
  onStrategyChange: (value: string) => void;
  onSaveSettings: () => void;
}

export function TradingControls({
  coin,
  autoTradingEnabled,
  allocation,
  strategy,
  onToggleAutoTrading,
  onAllocationChange,
  onStrategyChange,
  onSaveSettings
}: TradingControlsProps) {
  const [rsiThreshold, setRsiThreshold] = useState('30');
  const [stopLoss, setStopLoss] = useState('5');
  const [takeProfit, setTakeProfit] = useState('10');
  const [maxTrades, setMaxTrades] = useState('3');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="auto-trading">Auto-Trading</Label>
          <p className="text-xs text-muted-foreground">
            Enable automated trading for {coin.symbol}
          </p>
        </div>
        <Switch 
          id="auto-trading" 
          checked={autoTradingEnabled}
          onCheckedChange={onToggleAutoTrading}
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="allocation">Allocation Amount</Label>
        <Input
          id="allocation"
          type="number"
          value={allocation}
          onChange={(e) => onAllocationChange(e.target.value)}
          placeholder="1000"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="strategy">Trading Strategy</Label>
        <Select value={strategy} onValueChange={onStrategyChange}>
          <SelectTrigger id="strategy">
            <SelectValue placeholder="Select strategy" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Default (RSI-based)</SelectItem>
            <SelectItem value="conservative">Conservative</SelectItem>
            <SelectItem value="aggressive">Aggressive</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {strategy === 'custom' && (
        <div className="space-y-3 pt-2 border-t">
          <h4 className="text-sm font-medium">Custom Strategy Parameters</h4>
          
          <div className="space-y-2">
            <Label htmlFor="rsi-threshold">RSI Threshold</Label>
            <Input
              id="rsi-threshold"
              type="number"
              value={rsiThreshold}
              onChange={(e) => setRsiThreshold(e.target.value)}
              placeholder="30"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="stop-loss">Stop Loss (%)</Label>
            <Input
              id="stop-loss"
              type="number"
              value={stopLoss}
              onChange={(e) => setStopLoss(e.target.value)}
              placeholder="5"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="take-profit">Take Profit (%)</Label>
            <Input
              id="take-profit"
              type="number"
              value={takeProfit}
              onChange={(e) => setTakeProfit(e.target.value)}
              placeholder="10"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="max-trades">Max Concurrent Trades</Label>
            <Input
              id="max-trades"
              type="number"
              value={maxTrades}
              onChange={(e) => setMaxTrades(e.target.value)}
              placeholder="3"
            />
          </div>
        </div>
      )}
      
      <div className="pt-4 border-t">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Status</span>
          <Badge variant={autoTradingEnabled ? "default" : "secondary"}>
            {autoTradingEnabled ? "Active" : "Inactive"}
          </Badge>
        </div>
        
        <div className="flex space-x-2">
          <Button onClick={onSaveSettings} className="flex-1">
            <Settings className="h-4 w-4 mr-2" />
            Save Settings
          </Button>
          {autoTradingEnabled ? (
            <Button onClick={onToggleAutoTrading} variant="destructive" className="flex-1">
              <Pause className="h-4 w-4 mr-2" />
              Stop Trading
            </Button>
          ) : (
            <Button onClick={onToggleAutoTrading} className="flex-1">
              <Play className="h-4 w-4 mr-2" />
              Start Trading
            </Button>
          )}
        </div>
      </div>
      
      <div className="pt-4 border-t">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <AlertTriangle className="h-4 w-4" />
          <span>Trading involves risk. Only trade with money you can afford to lose.</span>
        </div>
      </div>
    </div>
  );
}