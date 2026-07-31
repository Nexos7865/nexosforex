export interface MarketTicker {
  id: string;
  symbol: string;
  name: string;
  pair: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: string;
  marketCap?: string;
  type: "crypto" | "forex" | "commodity";
  sparkline: number[];
  decimalPlaces: number;
  iconBg: string;
}

export const DEFAULT_MARKETS: MarketTicker[] = [
  {
    id: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    pair: "BTC/USDT",
    price: 68940.50,
    change24h: 3.42,
    high24h: 69820.00,
    low24h: 67150.00,
    volume24h: "38.4B",
    marketCap: "1.35T",
    type: "crypto",
    decimalPlaces: 2,
    iconBg: "#F7931A",
    sparkline: [67200, 67500, 67100, 68000, 67900, 68400, 68940],
  },
  {
    id: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    pair: "ETH/USDT",
    price: 3540.20,
    change24h: 4.18,
    high24h: 3620.00,
    low24h: 3390.00,
    volume24h: "21.6B",
    marketCap: "425.8B",
    type: "crypto",
    decimalPlaces: 2,
    iconBg: "#627EEA",
    sparkline: [3400, 3420, 3390, 3480, 3510, 3490, 3540],
  },
  {
    id: "solana",
    symbol: "SOL",
    name: "Solana",
    pair: "SOL/USDT",
    price: 194.85,
    change24h: 6.85,
    high24h: 198.50,
    low24h: 181.20,
    volume24h: "7.9B",
    marketCap: "91.2B",
    type: "crypto",
    decimalPlaces: 2,
    iconBg: "#14F195",
    sparkline: [182, 185, 183, 189, 191, 190, 194.85],
  },
  {
    id: "binancecoin",
    symbol: "BNB",
    name: "BNB",
    pair: "BNB/USDT",
    price: 612.40,
    change24h: 1.95,
    high24h: 618.00,
    low24h: 598.00,
    volume24h: "1.8B",
    marketCap: "89.4B",
    type: "crypto",
    decimalPlaces: 2,
    iconBg: "#F3BA2F",
    sparkline: [600, 604, 601, 608, 610, 609, 612.4],
  },
  {
    id: "ripple",
    symbol: "XRP",
    name: "XRP",
    pair: "XRP/USDT",
    price: 2.3450,
    change24h: -1.20,
    high24h: 2.4500,
    low24h: 2.2800,
    volume24h: "4.2B",
    marketCap: "132.5B",
    type: "crypto",
    decimalPlaces: 4,
    iconBg: "#23292F",
    sparkline: [2.42, 2.40, 2.38, 2.35, 2.33, 2.36, 2.345],
  },
  {
    id: "dogecoin",
    symbol: "DOGE",
    name: "Dogecoin",
    pair: "DOGE/USDT",
    price: 0.2845,
    change24h: 8.74,
    high24h: 0.2980,
    low24h: 0.2580,
    volume24h: "3.1B",
    marketCap: "41.8B",
    type: "crypto",
    decimalPlaces: 4,
    iconBg: "#C2A633",
    sparkline: [0.26, 0.265, 0.262, 0.274, 0.279, 0.281, 0.2845],
  },
  {
    id: "cardano",
    symbol: "ADA",
    name: "Cardano",
    pair: "ADA/USDT",
    price: 0.8840,
    change24h: 2.40,
    high24h: 0.9100,
    low24h: 0.8550,
    volume24h: "1.4B",
    marketCap: "31.2B",
    type: "crypto",
    decimalPlaces: 4,
    iconBg: "#0033AD",
    sparkline: [0.86, 0.87, 0.865, 0.875, 0.88, 0.882, 0.884],
  },
  {
    id: "avalanche-2",
    symbol: "AVAX",
    name: "Avalanche",
    pair: "AVAX/USDT",
    price: 36.40,
    change24h: 5.12,
    high24h: 37.80,
    low24h: 34.20,
    volume24h: "920M",
    marketCap: "14.8B",
    type: "crypto",
    decimalPlaces: 2,
    iconBg: "#E84142",
    sparkline: [34.5, 35.0, 34.8, 35.6, 36.1, 35.9, 36.4],
  },
  {
    id: "chainlink",
    symbol: "LINK",
    name: "Chainlink",
    pair: "LINK/USDT",
    price: 18.75,
    change24h: 3.80,
    high24h: 19.30,
    low24h: 17.80,
    volume24h: "740M",
    marketCap: "11.4B",
    type: "crypto",
    decimalPlaces: 2,
    iconBg: "#375BD2",
    sparkline: [17.9, 18.2, 18.0, 18.4, 18.6, 18.5, 18.75],
  },
  {
    id: "polkadot",
    symbol: "DOT",
    name: "Polkadot",
    pair: "DOT/USDT",
    price: 8.92,
    change24h: -0.45,
    high24h: 9.20,
    low24h: 8.75,
    volume24h: "480M",
    marketCap: "12.8B",
    type: "crypto",
    decimalPlaces: 2,
    iconBg: "#E6007A",
    sparkline: [9.1, 9.05, 9.0, 8.95, 8.98, 8.90, 8.92],
  },
  // Forex & Commodities
  {
    id: "gold",
    symbol: "XAU",
    name: "Gold / USD",
    pair: "XAU/USD",
    price: 2682.40,
    change24h: 0.85,
    high24h: 2694.00,
    low24h: 2658.00,
    volume24h: "84.2B",
    marketCap: "17.2T",
    type: "commodity",
    decimalPlaces: 2,
    iconBg: "#FFD700",
    sparkline: [2660, 2665, 2662, 2672, 2676, 2680, 2682.4],
  },
  {
    id: "eurusd",
    symbol: "EUR",
    name: "Euro / US Dollar",
    pair: "EUR/USD",
    price: 1.0845,
    change24h: -0.15,
    high24h: 1.0880,
    low24h: 1.0820,
    volume24h: "140B",
    marketCap: "Forex FX",
    type: "forex",
    decimalPlaces: 4,
    iconBg: "#0052B4",
    sparkline: [1.086, 1.085, 1.084, 1.0855, 1.0848, 1.0842, 1.0845],
  },
  {
    id: "gbpusd",
    symbol: "GBP",
    name: "British Pound / USD",
    pair: "GBP/USD",
    price: 1.2960,
    change24h: 0.28,
    high24h: 1.3010,
    low24h: 1.2910,
    volume24h: "95B",
    marketCap: "Forex FX",
    type: "forex",
    decimalPlaces: 4,
    iconBg: "#C8102E",
    sparkline: [1.293, 1.294, 1.292, 1.295, 1.297, 1.2955, 1.296],
  },
  {
    id: "usdjpy",
    symbol: "JPY",
    name: "USD / Japanese Yen",
    pair: "USD/JPY",
    price: 153.40,
    change24h: -0.42,
    high24h: 154.20,
    low24h: 152.80,
    volume24h: "110B",
    marketCap: "Forex FX",
    type: "forex",
    decimalPlaces: 2,
    iconBg: "#BC002D",
    sparkline: [153.9, 153.7, 154.0, 153.5, 153.6, 153.3, 153.4],
  }
];

export interface CandleData {
  time: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Generate realistic candlestick data for any pair and interval
export function generateCandles(basePrice: number, count: number = 60, intervalMinutes: number = 5): CandleData[] {
  const candles: CandleData[] = [];
  const now = Date.now();
  const stepMs = intervalMinutes * 60 * 1000;
  
  let currentClose = basePrice * (1 - (count * 0.0015)); // starting point
  
  for (let i = count - 1; i >= 0; i--) {
    const timeMs = now - (i * stepMs);
    const date = new Date(timeMs);
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // random walk volatility
    const volatility = basePrice * 0.0035;
    const change = (Math.random() - 0.48) * volatility;
    const open = currentClose;
    const close = Math.max(open + change, basePrice * 0.5);
    const high = Math.max(open, close) + Math.random() * (volatility * 0.6);
    const low = Math.min(open, close) - Math.random() * (volatility * 0.6);
    const volume = Math.floor(Math.random() * 500 + 50) * (basePrice > 1000 ? 1 : 50);
    
    candles.push({
      time: timeStr,
      timestamp: timeMs,
      open: Number(open.toFixed(basePrice < 10 ? 4 : 2)),
      high: Number(high.toFixed(basePrice < 10 ? 4 : 2)),
      low: Number(low.toFixed(basePrice < 10 ? 4 : 2)),
      close: Number(close.toFixed(basePrice < 10 ? 4 : 2)),
      volume,
    });
    
    currentClose = close;
  }
  
  return candles;
}
