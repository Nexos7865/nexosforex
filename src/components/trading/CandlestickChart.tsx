"use client";

import React, { useState, useEffect, useMemo } from "react";
import { generateCandles, CandleData } from "@/lib/market-data";
import { TrendingUp, Maximize2, RefreshCw, BarChart2, Activity } from "lucide-react";

interface CandlestickChartProps {
  symbol: string;
  pair: string;
  currentPrice: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: string;
  decimalPlaces?: number;
}

export default function CandlestickChart({
  symbol,
  pair,
  currentPrice,
  change24h,
  high24h,
  low24h,
  volume24h,
  decimalPlaces = 2,
}: CandlestickChartProps) {
  const [timeframe, setTimeframe] = useState<"1m" | "5m" | "15m" | "1h" | "4h" | "1D">("5m");
  const [candles, setCandles] = useState<CandleData[]>([]);
  const [hoveredCandle, setHoveredCandle] = useState<CandleData | null>(null);
  const [showIndicators, setShowIndicators] = useState(true);

  // Generate or update candles when pair or timeframe changes
  useEffect(() => {
    const tfMinutes = timeframe === "1m" ? 1 : timeframe === "5m" ? 5 : timeframe === "15m" ? 15 : timeframe === "1h" ? 60 : timeframe === "4h" ? 240 : 1440;
    const initialCandles = generateCandles(currentPrice, 50, tfMinutes);
    setCandles(initialCandles);
  }, [pair, timeframe]);

  // Real-time tick updates on the latest candle
  useEffect(() => {
    const interval = setInterval(() => {
      setCandles((prevCandles) => {
        if (prevCandles.length === 0) return prevCandles;
        const lastIndex = prevCandles.length - 1;
        const lastCandle = prevCandles[lastIndex];
        
        // Random micro fluctuation around currentPrice
        const jitter = (Math.random() - 0.49) * (currentPrice * 0.0008);
        const newClose = Number((lastCandle.close + jitter).toFixed(decimalPlaces));
        const newHigh = Math.max(lastCandle.high, newClose);
        const newLow = Math.min(lastCandle.low, newClose);
        const newVol = lastCandle.volume + Math.floor(Math.random() * 5);

        const updatedLast = {
          ...lastCandle,
          close: newClose,
          high: newHigh,
          low: newLow,
          volume: newVol,
        };

        const next = [...prevCandles];
        next[lastIndex] = updatedLast;
        return next;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [currentPrice, decimalPlaces]);

  // Calculate Chart min / max bounds
  const { minPrice, maxPrice, maxVolume } = useMemo(() => {
    if (candles.length === 0) return { minPrice: 0, maxPrice: 100, maxVolume: 100 };
    let min = Infinity;
    let max = -Infinity;
    let maxVol = 0;

    candles.forEach((c) => {
      if (c.low < min) min = c.low;
      if (c.high > max) max = c.high;
      if (c.volume > maxVol) maxVol = c.volume;
    });

    const padding = (max - min) * 0.08 || 1;
    return {
      minPrice: min - padding,
      maxPrice: max + padding,
      maxVolume: maxVol || 1,
    };
  }, [candles]);

  const activeCandle = hoveredCandle || (candles.length > 0 ? candles[candles.length - 1] : null);

  // SVG dimensions
  const svgWidth = 800;
  const svgHeight = 420;
  const chartHeight = 310;
  const volumeHeight = 70;
  const volumeTop = 330;

  const candleWidth = Math.max(4, (svgWidth - 60) / (candles.length || 1) - 4);

  // Helper coordinate mapper
  const getY = (val: number) => {
    if (maxPrice === minPrice) return chartHeight / 2;
    return chartHeight - ((val - minPrice) / (maxPrice - minPrice)) * chartHeight;
  };

  // EMA Calculation helper for smooth indicators
  const ema20Points = useMemo(() => {
    if (candles.length < 5) return "";
    const k = 2 / (20 + 1);
    let ema = candles[0].close;
    return candles.map((c, i) => {
      ema = c.close * k + ema * (1 - k);
      const x = 30 + i * (candleWidth + 4) + candleWidth / 2;
      const y = getY(ema);
      return `${x},${y}`;
    }).join(" ");
  }, [candles, minPrice, maxPrice]);

  const isPositive = change24h >= 0;

  return (
    <div className="w-full bg-[#0b101d] border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-xl">
      {/* Chart Top Bar */}
      <div className="p-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4 bg-[#0d1424]">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white">{pair}</h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                Live Pro Feed
              </span>
            </div>
            <div className="flex items-center gap-3 mt-0.5">
              <span className={`text-xl font-mono font-extrabold ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                ${currentPrice < 1 ? currentPrice.toFixed(4) : currentPrice.toLocaleString(undefined, { minimumFractionDigits: decimalPlaces, maximumFractionDigits: decimalPlaces })}
              </span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${isPositive ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-rose-500/20 text-rose-400 border border-rose-500/30"}`}>
                {isPositive ? "+" : ""}{change24h}%
              </span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-5 border-l border-slate-800 pl-4 text-xs">
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">24h High</span>
              <span className="font-mono text-slate-200 font-medium">${high24h.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">24h Low</span>
              <span className="font-mono text-slate-200 font-medium">${low24h.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">24h Volume</span>
              <span className="font-mono text-slate-200 font-medium">{volume24h}</span>
            </div>
          </div>
        </div>

        {/* Timeframe selector & Tools */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#121b2f] p-1 rounded-xl border border-slate-800">
            {(["1m", "5m", "15m", "1h", "4h", "1D"] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  timeframe === tf
                    ? "bg-[#00ff88] text-black shadow-[0_0_8px_rgba(0,255,136,0.3)]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowIndicators(!showIndicators)}
            className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              showIndicators
                ? "bg-[#00e5ff]/10 text-[#00e5ff] border-[#00e5ff]/30"
                : "bg-slate-800/60 text-slate-400 border-slate-700 hover:text-white"
            }`}
            title="Toggle EMA 20 & Volume Indicators"
          >
            <Activity className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">EMA 20</span>
          </button>
        </div>
      </div>

      {/* OHLC Bar details */}
      {activeCandle && (
        <div className="px-4 py-1.5 bg-[#090d18] border-b border-slate-800/60 flex items-center gap-4 text-[11px] font-mono text-slate-300 overflow-x-auto select-none">
          <span className="text-slate-400 font-sans">{activeCandle.time}</span>
          <span>O: <strong className="text-slate-100">${activeCandle.open}</strong></span>
          <span>H: <strong className="text-emerald-400">${activeCandle.high}</strong></span>
          <span>L: <strong className="text-rose-400">${activeCandle.low}</strong></span>
          <span>C: <strong className={activeCandle.close >= activeCandle.open ? "text-emerald-400" : "text-rose-400"}>${activeCandle.close}</strong></span>
          <span>Vol: <strong className="text-[#00e5ff]">{activeCandle.volume.toLocaleString()}</strong></span>
        </div>
      )}

      {/* Candlestick Canvas SVG Graphic */}
      <div className="relative w-full h-[380px] p-2 select-none overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="volGradGreen" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00ff88" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#00ff88" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="volGradRed" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ff3366" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ff3366" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Grid lines horizontal */}
          {[0.2, 0.4, 0.6, 0.8].map((ratio, i) => {
            const y = chartHeight * ratio;
            const priceLevel = maxPrice - ratio * (maxPrice - minPrice);
            return (
              <g key={i}>
                <line x1="20" y1={y} x2={svgWidth - 65} y2={y} stroke="#1e293b" strokeDasharray="3 3" strokeWidth="0.8" />
                <text x={svgWidth - 60} y={y + 3} fill="#64748b" fontSize="10" fontFamily="monospace">
                  ${priceLevel < 1 ? priceLevel.toFixed(4) : priceLevel.toFixed(decimalPlaces)}
                </text>
              </g>
            );
          })}

          {/* Volume separator */}
          <line x1="20" y1={volumeTop - 10} x2={svgWidth - 20} y2={volumeTop - 10} stroke="#1e293b" strokeWidth="1" />
          <text x="25" y={volumeTop + 2} fill="#64748b" fontSize="9" fontWeight="bold">VOL (USDT)</text>

          {/* Candlesticks & Volume Bars */}
          {candles.map((candle, idx) => {
            const x = 30 + idx * (candleWidth + 4);
            const isBullish = candle.close >= candle.open;
            const color = isBullish ? "#00ff88" : "#ff3366";
            
            const highY = getY(candle.high);
            const lowY = getY(candle.low);
            const openY = getY(candle.open);
            const closeY = getY(candle.close);
            
            const bodyTop = Math.min(openY, closeY);
            const bodyHeight = Math.max(2, Math.abs(openY - closeY));

            // Volume bar
            const vHeight = (candle.volume / maxVolume) * volumeHeight;
            const vY = svgHeight - vHeight - 10;

            return (
              <g
                key={idx}
                className="cursor-pointer transition-opacity hover:opacity-80"
                onMouseEnter={() => setHoveredCandle(candle)}
                onMouseLeave={() => setHoveredCandle(null)}
              >
                {/* Wick */}
                <line
                  x1={x + candleWidth / 2}
                  y1={highY}
                  x2={x + candleWidth / 2}
                  y2={lowY}
                  stroke={color}
                  strokeWidth="1.5"
                />
                {/* Candle Body */}
                <rect
                  x={x}
                  y={bodyTop}
                  width={candleWidth}
                  height={bodyHeight}
                  fill={color}
                  rx="1"
                />
                {/* Volume Bar */}
                <rect
                  x={x}
                  y={vY}
                  width={candleWidth}
                  height={vHeight}
                  fill={isBullish ? "url(#volGradGreen)" : "url(#volGradRed)"}
                  rx="1"
                />
              </g>
            );
          })}

          {/* EMA 20 line indicator */}
          {showIndicators && ema20Points && (
            <polyline
              fill="none"
              stroke="#00e5ff"
              strokeWidth="2"
              points={ema20Points}
              strokeOpacity="0.8"
            />
          )}

          {/* Current Price Ticker Line */}
          {candles.length > 0 && (
            <g>
              <line
                x1="20"
                y1={getY(candles[candles.length - 1].close)}
                x2={svgWidth - 65}
                y2={getY(candles[candles.length - 1].close)}
                stroke={isPositive ? "#00ff88" : "#ff3366"}
                strokeDasharray="4 2"
                strokeWidth="1.2"
              />
              <rect
                x={svgWidth - 62}
                y={getY(candles[candles.length - 1].close) - 9}
                width="60"
                height="18"
                fill={isPositive ? "#00ff88" : "#ff3366"}
                rx="3"
              />
              <text
                x={svgWidth - 58}
                y={getY(candles[candles.length - 1].close) + 3}
                fill="#000"
                fontSize="9"
                fontWeight="bold"
                fontFamily="monospace"
              >
                ${candles[candles.length - 1].close}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
