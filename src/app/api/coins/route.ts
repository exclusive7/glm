import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface BinanceTicker {
  symbol: string;
  lastPrice: number;
  priceChangePercent: number;
  volume: number;
  quoteVolume: number;
}

interface CoinData {
  symbol: string;
  baseSymbol: string;
  name: string;
  lastPrice: number;
  priceChangePercent: number;
  volume: number;
  quoteVolume: number;
  marketCap?: number;
  rank: number;
}

// Helper function to get proper coin names
function getCoinName(symbol: string): string {
  const coinNames: { [key: string]: string } = {
    'BTC': 'Bitcoin',
    'ETH': 'Ethereum',
    'BNB': 'Binance Coin',
    'SOL': 'Solana',
    'XRP': 'Ripple',
    'ADA': 'Cardano',
    'DOGE': 'Dogecoin',
    'MATIC': 'Polygon',
    'DOT': 'Polkadot',
    'AVAX': 'Avalanche',
    'SHIB': 'Shiba Inu',
    'LTC': 'Litecoin',
    'BCH': 'Bitcoin Cash',
    'LINK': 'Chainlink',
    'UNI': 'Uniswap',
    'ATOM': 'Cosmos',
    'ETC': 'Ethereum Classic',
    'FIL': 'Filecoin',
    'TRX': 'TRON',
    'XLM': 'Stellar',
    'NEAR': 'NEAR Protocol',
    'FTM': 'Fantom',
    'APT': 'Aptos',
    'ARB': 'Arbitrum',
    'OP': 'Optimism',
    'SUI': 'Sui',
    'TIA': 'Celestia',
    'INJ': 'Injective',
    'ALGO': 'Algorand',
    'QNT': 'Quant',
    'AR': 'Arweave',
    'MANA': 'Decentraland',
    'SAND': 'The Sandbox',
    'AXS': 'Axie Infinity',
    'ENJ': 'Enjin Coin',
    'GRT': 'The Graph',
    'HBAR': 'Hedera',
    'IMX': 'Immutable X',
    'ROSE': 'Oasis Network',
    'RNDR': 'Render Token',
    'DYDX': 'dYdX',
    'CELO': 'Celo',
    'FLR': 'Flare',
    'JASMY': 'JasmyCoin',
    'PYTH': 'Pyth Network',
    'HFT': 'Hashflow',
    'RUNE': 'THORChain',
    'FET': 'Fetch.ai',
    'METIS': 'Metis',
    'SUSHI': 'SushiSwap',
    'FXS': 'Frax Share',
    'ILV': 'Illuvium',
    'CHZ': 'Chiliz',
    'AAVE': 'Aave',
    'MKR': 'Maker',
    'COMP': 'Compound',
    'YFI': 'yearn.finance',
    'SNX': 'Synthetix',
    'CRV': 'Curve DAO Token',
    'BAL': 'Balancer',
    'ZRX': '0x',
    'BAND': 'Band Protocol',
    'REN': 'Ren',
    'KNC': 'Kyber Network',
    'LRC': 'Loopring',
    'GALA': 'Gala'
  };
  return coinNames[symbol] || symbol;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search') || '';

    // Fetch top coins from Binance (no API key needed for public data)
    const binanceResponse = await fetch(
      'https://api.binance.com/api/v3/ticker/24hr'
    );
    
    if (!binanceResponse.ok) {
      throw new Error('Failed to fetch Binance data');
    }

    const binanceData: BinanceTicker[] = await binanceResponse.json();
    
    // Filter for USDT pairs and remove fictional tokens - only include real, established cryptocurrencies
    const realCoins = [
      'BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'ADA', 'DOGE', 'MATIC', 'DOT', 'AVAX', 
      'SHIB', 'LTC', 'BCH', 'LINK', 'UNI', 'ATOM', 'ETC', 'FIL', 'TRX', 'XLM', 
      'NEAR', 'FTM', 'APT', 'ARB', 'OP', 'SUI', 'TIA', 'INJ', 'ALGO', 'QNT', 
      'AR', 'MANA', 'SAND', 'AXS', 'ENJ', 'GRT', 'HBAR', 'IMX', 'ROSE', 'RNDR', 
      'DYDX', 'CELO', 'FLR', 'JASMY', 'PYTH', 'HFT', 'RUNE', 'FET', 'METIS', 
      'SUSHI', 'FXS', 'ILV', 'CHZ', 'AAVE', 'MKR', 'COMP', 'YFI', 'SNX', 'CRV',
      'BAL', 'ZRX', 'BAND', 'REN', 'KNC', 'LRC', 'GALA'
    ];
    
    const usdtPairs = binanceData
      .filter(coin => coin.symbol.endsWith('USDT'))
      .filter(coin => {
        const baseSymbol = coin.symbol.replace('USDT', '');
        return realCoins.includes(baseSymbol);
      })
      .map(coin => ({
        symbol: coin.symbol, // Keep full symbol for trading
        baseSymbol: coin.symbol.replace('USDT', ''),
        name: getCoinName(coin.symbol.replace('USDT', '')),
        lastPrice: parseFloat(coin.lastPrice.toString()),
        priceChangePercent: parseFloat(coin.priceChangePercent.toString()),
        volume: parseFloat(coin.volume.toString()),
        quoteVolume: parseFloat(coin.quoteVolume.toString()),
        marketCap: 0 // Will be calculated properly below
      }))
      .filter(coin => 
        search === '' || 
        coin.baseSymbol.toLowerCase().includes(search.toLowerCase()) ||
        coin.name.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => b.quoteVolume - a.quoteVolume)
      .slice(0, limit);

    // Calculate proper market caps using circulating supply data
    const circulatingSupplies: { [key: string]: number } = {
      'BTC': 19780000, 'ETH': 120300000, 'BNB': 153400000, 'SOL': 466700000,
      'XRP': 54380000000, 'ADA': 36990000000, 'DOGE': 146800000000, 'MATIC': 10020000000,
      'DOT': 1386000000, 'AVAX': 393000000, 'SHIB': 589300000000000, 'LTC': 74400000,
      'BCH': 19780000, 'LINK': 587000000, 'UNI': 753000000, 'ATOM': 390000000,
      'ETC': 147800000, 'FIL': 581000000, 'TRX': 88780000000, 'XLM': 29400000000,
      'NEAR': 1130000000, 'FTM': 2800000000, 'APT': 425000000, 'ARB': 4100000000,
      'OP': 4290000000, 'SUI': 2900000000, 'TIA': 352000000, 'INJ': 93700000,
      'ALGO': 8280000000, 'QNT': 12100000, 'AR': 1850000000, 'MANA': 1900000000,
      'SAND': 2500000000, 'AXS': 135000000, 'ENJ': 834000000, 'GRT': 930000000,
      'HBAR': 35800000000, 'IMX': 1420000000, 'ROSE': 10800000000, 'RNDR': 361000000,
      'DYDX': 141000000, 'CELO': 470000000, 'FLR': 28600000000, 'JASMY': 49000000000,
      'PYTH': 2100000000, 'HFT': 334000000, 'RUNE': 417000000, 'FET': 2630000000,
      'METIS': 5600000, 'SUSHI': 193000000, 'FXS': 99000000, 'ILV': 8000000,
      'CHZ': 910000000, 'AAVE': 16000000, 'MKR': 977000, 'COMP': 7400000,
      'YFI': 36600, 'SNX': 319000000, 'CRV': 1310000000, 'BAL': 258000000,
      'ZRX': 100000000, 'BAND': 150000000, 'REN': 1000000000, 'KNC': 144000000,
      'LRC': 1340000000, 'GALA': 37600000000
    };

    // Add proper market cap calculations - only include coins with known circulating supplies
    const coinsWithMarketCap = usdtPairs
      .filter(coin => circulatingSupplies[coin.baseSymbol]) // Only include coins we have accurate data for
      .map(coin => ({
        ...coin,
        marketCap: coin.lastPrice * circulatingSupplies[coin.baseSymbol]
      }));

    // Add ranks based on market cap (more accurate than volume)
    const coinsWithRank: CoinData[] = coinsWithMarketCap
      .sort((a, b) => b.marketCap - a.marketCap)
      .map((coin, index) => ({
        ...coin,
        rank: index + 1
      }));

    // Update database with latest coin data using only fields that exist in schema
    for (const coin of coinsWithRank) {
      await db.coin.upsert({
        where: { symbol: coin.symbol }, // Use full symbol as ID
        update: {
          name: coin.name,
          currentPrice: coin.lastPrice,
          change24h: coin.priceChangePercent,
          volume24h: coin.volume,
          marketCap: coin.marketCap || 0,
          rank: coin.rank,
          lastUpdated: new Date()
        },
        create: {
          symbol: coin.symbol,
          name: coin.name,
          currentPrice: coin.lastPrice,
          change24h: coin.priceChangePercent,
          volume24h: coin.volume,
          marketCap: coin.marketCap || 0,
          rank: coin.rank
        }
      });
    }

    return NextResponse.json({
      coins: coinsWithRank,
      total: coinsWithRank.length
    });

  } catch (error) {
    console.error('Error fetching coins:', error);
    return NextResponse.json(
      { error: 'Failed to fetch coins data' },
      { status: 500 }
    );
  }
}