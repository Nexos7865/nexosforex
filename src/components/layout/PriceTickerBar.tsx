"use client";

import React, { useEffect, useState } from "react";
import { DEFAULT_MARKETS, MarketTicker } from "@/lib/market-data";
import { TrendingUp, TrendingDown } from "lucide-react";
import Link from "next/link";

export default function PriceTickerBar() {
  const [markets, setMarkets] = useState<MarketTicker[]>(DEFAULT_MARKETS);

  useEffect(() => {
    async function fetchPrices() {
      try {
        const res = await fetch("/api/market/prices");
        if (res.ok) {
          const data = await res.json();
          if (data.markets) {
            setMarkets(data.markets);
          }
        }
      } catch (err) {
        // use fallback
      }
    }

    fetchPrices();
    const interval = setInterval(fetchPrices, 12000);
    return () => clearInterval(interval);
  }, []);

  // Double list for smooth infinite scroll marquee
  const tickerItems = [...markets, ...markets];

  return (
    <div className="w-full bg-[#080d1a] border-b border-[#1b253b] overflow-hidden py-1.5 z-30 select-none">
      <div className="ticker-track flex items-center gap-8">
        {tickerItems.map((item, idx) => {
          const isPos = item.change24h >= 0;
          return (
            <Link
              key={`${item.id}-${idx}`}
              href={`/trade?pair=${encodeURIComponent(item.pair)}`}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity whitespace-nowrap cursor-pointer text-xs"
            >
              <span className="font-semibold text-slate-300">{item.symbol}</span>
              <span className="text-slate-400">/USDT</span>
              <span className="font-mono font-medium text-slate-100">
                ${item.price < 1 ? item.price.toFixed(4) : item.price.toLocaleString(undefined, { minimumFractionDigits: item.decimalPlaces, maximumFractionDigits: item.decimalPlaces })}
              </span>
              <span
                className={`flex items-center text-[11px] font-semibold ${
                  isPos ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {isPos ? <TrendingUp className="w-3 h-3 mr-0.5 inline" /> : <TrendingDown className="w-3 h-3 mr-0.5 inline" />}
                {isPos ? "+" : ""}{item.change24h}%
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
