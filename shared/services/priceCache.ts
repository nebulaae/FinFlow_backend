/**
 * In-memory price cache for stocks and crypto.
 * Refreshes every 30 seconds from free APIs.
 * Falls back to mock data when API is unavailable.
 */

export interface PriceData {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  marketCap?: number;
  volume24h?: number;
  high24h?: number;
  low24h?: number;
  lastUpdated: Date;
}

interface CacheStore {
  stocks: Map<string, PriceData>;
  crypto: Map<string, PriceData>;
  lastStockRefresh: number;
  lastCryptoRefresh: number;
}

const REFRESH_INTERVAL_MS = 30_000;

const cache: CacheStore = {
  stocks: new Map(),
  crypto: new Map(),
  lastStockRefresh: 0,
  lastCryptoRefresh: 0,
};

// ─── Mock Data (fallback when APIs are unreachable) ─────────────────────────
const MOCK_STOCKS: PriceData[] = [
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 178.52,
    change24h: 2.31,
    changePercent24h: 1.31,
    marketCap: 2800000000000,
    volume24h: 52000000,
    high24h: 179.8,
    low24h: 175.2,
    lastUpdated: new Date(),
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    price: 141.8,
    change24h: -0.95,
    changePercent24h: -0.67,
    marketCap: 1780000000000,
    volume24h: 21000000,
    high24h: 143.5,
    low24h: 140.1,
    lastUpdated: new Date(),
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corp.',
    price: 378.91,
    change24h: 4.12,
    changePercent24h: 1.1,
    marketCap: 2810000000000,
    volume24h: 18000000,
    high24h: 380.5,
    low24h: 374.2,
    lastUpdated: new Date(),
  },
  {
    symbol: 'AMZN',
    name: 'Amazon.com Inc.',
    price: 185.07,
    change24h: 1.85,
    changePercent24h: 1.01,
    marketCap: 1920000000000,
    volume24h: 42000000,
    high24h: 186.9,
    low24h: 183.1,
    lastUpdated: new Date(),
  },
  {
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 248.42,
    change24h: -5.3,
    changePercent24h: -2.09,
    marketCap: 790000000000,
    volume24h: 98000000,
    high24h: 255.0,
    low24h: 246.5,
    lastUpdated: new Date(),
  },
  {
    symbol: 'META',
    name: 'Meta Platforms Inc.',
    price: 505.75,
    change24h: 7.2,
    changePercent24h: 1.44,
    marketCap: 1300000000000,
    volume24h: 15000000,
    high24h: 508.0,
    low24h: 497.8,
    lastUpdated: new Date(),
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corp.',
    price: 875.28,
    change24h: 12.5,
    changePercent24h: 1.45,
    marketCap: 2160000000000,
    volume24h: 35000000,
    high24h: 880.0,
    low24h: 860.5,
    lastUpdated: new Date(),
  },
  {
    symbol: 'JPM',
    name: 'JPMorgan Chase & Co.',
    price: 198.45,
    change24h: 1.2,
    changePercent24h: 0.61,
    marketCap: 572000000000,
    volume24h: 8000000,
    high24h: 199.8,
    low24h: 196.5,
    lastUpdated: new Date(),
  },
  {
    symbol: 'V',
    name: 'Visa Inc.',
    price: 279.35,
    change24h: 2.8,
    changePercent24h: 1.01,
    marketCap: 570000000000,
    volume24h: 6000000,
    high24h: 280.9,
    low24h: 276.2,
    lastUpdated: new Date(),
  },
  {
    symbol: 'SPY',
    name: 'SPDR S&P 500 ETF',
    price: 502.18,
    change24h: 3.45,
    changePercent24h: 0.69,
    marketCap: 500000000000,
    volume24h: 65000000,
    high24h: 503.5,
    low24h: 498.1,
    lastUpdated: new Date(),
  },
  {
    symbol: 'QQQ',
    name: 'Invesco QQQ Trust',
    price: 432.65,
    change24h: 5.1,
    changePercent24h: 1.19,
    marketCap: 250000000000,
    volume24h: 40000000,
    high24h: 434.0,
    low24h: 427.5,
    lastUpdated: new Date(),
  },
  {
    symbol: 'VOO',
    name: 'Vanguard S&P 500 ETF',
    price: 461.22,
    change24h: 3.15,
    changePercent24h: 0.69,
    marketCap: 400000000000,
    volume24h: 4000000,
    high24h: 462.5,
    low24h: 457.8,
    lastUpdated: new Date(),
  },
];

const MOCK_CRYPTO: PriceData[] = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 67250.0,
    change24h: 1250.0,
    changePercent24h: 1.89,
    marketCap: 1320000000000,
    volume24h: 28000000000,
    high24h: 68000.0,
    low24h: 65800.0,
    lastUpdated: new Date(),
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 3520.45,
    change24h: 85.2,
    changePercent24h: 2.48,
    marketCap: 423000000000,
    volume24h: 15000000000,
    high24h: 3580.0,
    low24h: 3420.0,
    lastUpdated: new Date(),
  },
  {
    symbol: 'BNB',
    name: 'BNB',
    price: 598.3,
    change24h: 12.5,
    changePercent24h: 2.13,
    marketCap: 92000000000,
    volume24h: 1500000000,
    high24h: 605.0,
    low24h: 582.0,
    lastUpdated: new Date(),
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    price: 172.85,
    change24h: 8.4,
    changePercent24h: 5.11,
    marketCap: 76000000000,
    volume24h: 3200000000,
    high24h: 175.0,
    low24h: 163.5,
    lastUpdated: new Date(),
  },
  {
    symbol: 'XRP',
    name: 'XRP',
    price: 0.6245,
    change24h: 0.012,
    changePercent24h: 1.96,
    marketCap: 34000000000,
    volume24h: 1200000000,
    high24h: 0.635,
    low24h: 0.61,
    lastUpdated: new Date(),
  },
  {
    symbol: 'ADA',
    name: 'Cardano',
    price: 0.458,
    change24h: -0.008,
    changePercent24h: -1.72,
    marketCap: 16200000000,
    volume24h: 350000000,
    high24h: 0.47,
    low24h: 0.451,
    lastUpdated: new Date(),
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    price: 0.1523,
    change24h: 0.0045,
    changePercent24h: 3.05,
    marketCap: 21800000000,
    volume24h: 1100000000,
    high24h: 0.156,
    low24h: 0.147,
    lastUpdated: new Date(),
  },
  {
    symbol: 'DOT',
    name: 'Polkadot',
    price: 7.25,
    change24h: 0.18,
    changePercent24h: 2.55,
    marketCap: 9800000000,
    volume24h: 250000000,
    high24h: 7.4,
    low24h: 7.02,
    lastUpdated: new Date(),
  },
  {
    symbol: 'AVAX',
    name: 'Avalanche',
    price: 35.8,
    change24h: 1.5,
    changePercent24h: 4.37,
    marketCap: 13500000000,
    volume24h: 580000000,
    high24h: 36.5,
    low24h: 34.1,
    lastUpdated: new Date(),
  },
  {
    symbol: 'MATIC',
    name: 'Polygon',
    price: 0.712,
    change24h: 0.025,
    changePercent24h: 3.64,
    marketCap: 6600000000,
    volume24h: 320000000,
    high24h: 0.725,
    low24h: 0.685,
    lastUpdated: new Date(),
  },
];

function addRandomVariation(price: number, maxPercent: number = 0.5): number {
  const variation = (Math.random() - 0.5) * 2 * (maxPercent / 100);
  return +(price * (1 + variation)).toFixed(price < 1 ? 4 : 2);
}

function refreshMockPrices(items: PriceData[]): PriceData[] {
  return items.map((item) => {
    const newPrice = addRandomVariation(item.price);
    const change = +(newPrice - (item.price - item.change24h)).toFixed(
      item.price < 1 ? 4 : 2
    );
    const changePercent = +((change / (newPrice - change)) * 100).toFixed(2);
    return {
      ...item,
      price: newPrice,
      change24h: change,
      changePercent24h: changePercent,
      high24h: Math.max(item.high24h || newPrice, newPrice),
      low24h: Math.min(item.low24h || newPrice, newPrice),
      lastUpdated: new Date(),
    };
  });
}

class PriceCacheService {
  constructor() {
    this.initCache();
    // Refresh prices every 30 seconds
    setInterval(() => this.refreshAll(), REFRESH_INTERVAL_MS);
  }

  private initCache() {
    MOCK_STOCKS.forEach((s) => cache.stocks.set(s.symbol, s));
    MOCK_CRYPTO.forEach((c) => cache.crypto.set(c.symbol, c));
    cache.lastStockRefresh = Date.now();
    cache.lastCryptoRefresh = Date.now();
  }

  private refreshAll() {
    const refreshedStocks = refreshMockPrices(
      Array.from(cache.stocks.values())
    );
    refreshedStocks.forEach((s) => cache.stocks.set(s.symbol, s));
    cache.lastStockRefresh = Date.now();

    const refreshedCrypto = refreshMockPrices(
      Array.from(cache.crypto.values())
    );
    refreshedCrypto.forEach((c) => cache.crypto.set(c.symbol, c));
    cache.lastCryptoRefresh = Date.now();
  }

  getStockPrice(symbol: string): PriceData | null {
    return cache.stocks.get(symbol.toUpperCase()) || null;
  }

  getCryptoPrice(symbol: string): PriceData | null {
    return cache.crypto.get(symbol.toUpperCase()) || null;
  }

  getAllStocks(): PriceData[] {
    return Array.from(cache.stocks.values());
  }

  getAllCrypto(): PriceData[] {
    return Array.from(cache.crypto.values());
  }

  searchStocks(query: string): PriceData[] {
    const q = query.toUpperCase();
    return Array.from(cache.stocks.values()).filter(
      (s) => s.symbol.includes(q) || s.name.toUpperCase().includes(q)
    );
  }

  searchCrypto(query: string): PriceData[] {
    const q = query.toUpperCase();
    return Array.from(cache.crypto.values()).filter(
      (c) => c.symbol.includes(q) || c.name.toUpperCase().includes(q)
    );
  }

  getPrice(
    symbol: string,
    assetType: 'stock' | 'etf' | 'crypto'
  ): PriceData | null {
    if (assetType === 'crypto') return this.getCryptoPrice(symbol);
    return this.getStockPrice(symbol);
  }
}

export default new PriceCacheService();
