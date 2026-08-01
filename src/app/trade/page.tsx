"use client";

import React, { useState, useEffect, useMemo, Suspense, lazy } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_MARKETS, MarketTicker } from "@/lib/market-data";

const CandlestickChart = lazy(() => import("@/components/trading/CandlestickChart"));
import {
  TrendingUp,
  TrendingDown,
  Zap,
  ShieldCheck,
  Percent,
  Sliders,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign
} from "lucide-react";

function TradeContent() {
  const searchParams = useSearchParams();
  const { user, refreshUserData } = useAuth();

  const [markets, setMarkets] = useState<MarketTicker[]>(DEFAULT_MARKETS);
  const [selectedPair, setSelectedPair] = useState<string>("BTC/USDT");
  const [activeSide, setActiveSide] = useState<"BUY" | "SELL">("BUY");
  const [orderType, setOrderType] = useState<"MARKET" | "LIMIT">("MARKET");
  const [limitPrice, setLimitPrice] = useState<string>("");
  const [amount, setAmount] = useState<string>("0.1");
  const [leverage, setLeverage] = useState<number>(10);
  const [takeProfit, setTakeProfit] = useState<string>("");
  const [stopLoss, setStopLoss] = useState<string>("");

  const [positions, setPositions] = useState<any[]>([]);
  const [openOrders, setOpenOrders] = useState<any[]>([]);
  const [bottomTab, setBottomTab] = useState<"positions" | "open_orders" | "recent_trades">("positions");
  
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pairSearch, setPairSearch] = useState("");

  // Select pair from URL query if provided
  useEffect(() => {
    const pairQuery = searchParams.get("pair");
    if (pairQuery) {
      setSelectedPair(decodeURIComponent(pairQuery));
    }
  }, [searchParams]);

  // Fetch prices
  const fetchPrices = async () => {
    try {
      const res = await fetch("/api/market/prices");
      if (res.ok) {
        const data = await res.json();
        if (data.markets) {
          setMarkets(data.markets);
        }
      }
    } catch (err) {}
  };

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 6000);
    return () => clearInterval(interval);
  }, []);

  // Fetch user positions & open orders
  const loadTradingData = async () => {
    if (!user?.id) return;
    try {
      const [posRes, ordRes] = await Promise.all([
        fetch(`/api/positions?userId=${user.id}`),
        fetch(`/api/orders?userId=${user.id}&status=OPEN`),
      ]);

      if (posRes.ok) {
        const data = await posRes.json();
        setPositions(data.positions || []);
      }
      if (ordRes.ok) {
        const data = await ordRes.json();
        setOpenOrders(data.orders || []);
      }
    } catch (err) {
      console.error("Trading data load error:", err);
    }
  };

  useEffect(() => {
    loadTradingData();
    const interval = setInterval(loadTradingData, 5000);
    return () => clearInterval(interval);
  }, [user?.id]);

  // Active selected market
  const currentMarket = useMemo(() => {
    return markets.find((m) => m.pair === selectedPair) || markets[0];
  }, [markets, selectedPair]);

  // Set default limit price when switching pair
  useEffect(() => {
    if (currentMarket) {
      setLimitPrice(currentMarket.price.toString());
    }
  }, [currentMarket]);

  // Order calculations
  const executionPrice = orderType === "MARKET" ? currentMarket.price : Number(limitPrice) || currentMarket.price;
  const numAmount = Number(amount) || 0;
  const totalValue = executionPrice * numAmount;
  const requiredMargin = totalValue / leverage;
  const estimatedFee = totalValue * 0.0005;

  // Estimated liquidation price
  const estLiquidation = activeSide === "BUY"
    ? executionPrice * (1 - (1 / leverage) * 0.9)
    : executionPrice * (1 + (1 / leverage) * 0.9);

  // Set amount by percentage of available balance
  const setAmountByPercent = (percent: number) => {
    if (!user) return;
    const avail = Number(user.usdtBalance);
    const targetMargin = (avail * (percent / 100));
    const targetTotal = targetMargin * leverage;
    const qty = targetTotal / (executionPrice || 1);
    setAmount(Number(qty.toFixed(currentMarket.decimalPlaces === 4 ? 2 : 4)).toString());
  };

  // Submit Order
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      setStatusMessage({ type: "error", text: "Please sign in or use Demo Trader to place orders." });
      return;
    }

    if (numAmount <= 0) {
      setStatusMessage({ type: "error", text: "Please enter a valid order amount." });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/trading/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          symbol: currentMarket.pair,
          marketType: currentMarket.type,
          side: activeSide,
          orderType,
          price: executionPrice,
          amount: numAmount,
          leverage,
          takeProfit: takeProfit ? Number(takeProfit) : null,
          stopLoss: stopLoss ? Number(stopLoss) : null,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({ type: "success", text: data.message });
        await refreshUserData();
        await loadTradingData();
        // Reset TP / SL
        setTakeProfit("");
        setStopLoss("");
      } else {
        setStatusMessage({ type: "error", text: data.error || "Order execution failed." });
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message || "Failed to submit order." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Close Active Position
  const handleClosePosition = async (posId: string) => {
    if (!user?.id) return;
    try {
      const res = await fetch("/api/trading/close-position", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          positionId: posId,
          userId: user.id,
          currentExitPrice: currentMarket.price,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({ type: "success", text: data.message });
        await refreshUserData();
        await loadTradingData();
      } else {
        setStatusMessage({ type: "error", text: data.error || "Failed to close position." });
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message });
    }
  };

  // Cancel Pending Order
  const handleCancelOrder = async (orderId: string) => {
    if (!user?.id) return;
    try {
      const res = await fetch("/api/trading/cancel-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, userId: user.id }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({ type: "success", text: "Order cancelled successfully." });
        await refreshUserData();
        await loadTradingData();
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message });
    }
  };

  // Filter pairs in selector
  const filteredMarkets = markets.filter(
    (m) => m.name.toLowerCase().includes(pairSearch.toLowerCase()) || m.pair.toLowerCase().includes(pairSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 p-2 sm:p-4 lg:p-6 space-y-4">
      
      {/* Toast Alert */}
      {statusMessage && (
        <div
          className={`p-3 rounded-xl border flex items-center justify-between text-xs animate-in fade-in ${
            statusMessage.type === "success"
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-rose-500/15 border-rose-500/40 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {statusMessage.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Terminal Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        
        {/* Left Col: Pairs Watchlist (3 cols) */}
        <div className="xl:col-span-3 bg-[#0c1220] border border-slate-800 rounded-2xl p-4 flex flex-col h-[580px] shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Markets Watchlist</h3>
            <span className="text-[10px] text-[#00ff88] bg-[#00ff88]/10 px-1.5 py-0.5 rounded font-mono">
              {markets.length} Pairs
            </span>
          </div>

          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={pairSearch}
              onChange={(e) => setPairSearch(e.target.value)}
              placeholder="Search pair (BTC, ETH...)"
              className="w-full bg-[#111827] border border-slate-800 rounded-xl pl-8 pr-2 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1 select-none">
            {filteredMarkets.map((m) => {
              const isSelected = m.pair === currentMarket.pair;
              const isPos = m.change24h >= 0;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedPair(m.pair)}
                  className={`w-full p-2.5 rounded-xl text-left transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "bg-[#00ff88]/15 border border-[#00ff88]/40 text-white"
                      : "hover:bg-slate-800/60 text-slate-300 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: m.iconBg || "#3b82f6" }}
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">{m.pair}</span>
                      <span className="text-[10px] text-slate-500 uppercase">{m.name}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold block text-slate-100">
                      ${m.price < 1 ? m.price.toFixed(4) : m.price.toLocaleString(undefined, { minimumFractionDigits: m.decimalPlaces, maximumFractionDigits: m.decimalPlaces })}
                    </span>
                    <span className={`text-[10px] font-bold ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                      {isPos ? "+" : ""}{m.change24h}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Col: Candlestick Chart (6 cols) */}
        <div className="xl:col-span-6 flex flex-col space-y-4">
          <Suspense fallback={<div className="h-[320px] w-full animate-pulse rounded-2xl bg-slate-900/60" />}>
            <CandlestickChart
              symbol={currentMarket.symbol}
              pair={currentMarket.pair}
              currentPrice={currentMarket.price}
              change24h={currentMarket.change24h}
              high24h={currentMarket.high24h}
              low24h={currentMarket.low24h}
              volume24h={currentMarket.volume24h}
              decimalPlaces={currentMarket.decimalPlaces}
            />
          </Suspense>
        </div>

        {/* Right Col: Order Placement Desk & Leverage (3 cols) */}
        <div className="xl:col-span-3 bg-[#0c1220] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
          
          <div className="space-y-3.5">
            {/* Long / Short Toggle */}
            <div className="grid grid-cols-2 p-1 bg-[#111827] rounded-xl border border-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveSide("BUY")}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  activeSide === "BUY"
                    ? "bg-[#00ff88] text-black shadow-[0_0_12px_rgba(0,255,136,0.3)]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                Buy / Long
              </button>
              <button
                type="button"
                onClick={() => setActiveSide("SELL")}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  activeSide === "SELL"
                    ? "bg-[#ff3366] text-white shadow-[0_0_12px_rgba(255,51,102,0.3)]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                Sell / Short
              </button>
            </div>

            {/* Order Type Toggle */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 bg-[#111827] p-0.5 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setOrderType("MARKET")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                    orderType === "MARKET" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Market
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("LIMIT")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                    orderType === "LIMIT" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Limit
                </button>
              </div>

              <span className="text-[11px] text-slate-400">
                Avail: <strong className="text-emerald-400 font-mono">${user ? Number(user.usdtBalance).toFixed(2) : "21,450.50"}</strong>
              </span>
            </div>

            {/* Limit Price Input if Limit Order */}
            {orderType === "LIMIT" && (
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Limit Price (USDT)</label>
                <input
                  type="number"
                  step="any"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  className="w-full bg-[#111827] border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#00ff88]"
                />
              </div>
            )}

            {/* Order Amount */}
            <div>
              <div className="flex items-center justify-between mb-1 text-[11px]">
                <label className="text-slate-400 font-medium">Order Quantity ({currentMarket.symbol})</label>
                <span className="text-slate-400 font-mono">≈ ${(totalValue).toFixed(2)} USDT</span>
              </div>
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#111827] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#00ff88]"
              />
            </div>

            {/* Quick Percentage Chips */}
            <div className="grid grid-cols-4 gap-1.5">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setAmountByPercent(pct)}
                  className="py-1 text-[10px] font-bold bg-[#111827] hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer"
                >
                  {pct}%
                </button>
              ))}
            </div>

            {/* Leverage Slider (1x - 100x) */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1 font-medium">
                  <Sliders className="w-3.5 h-3.5 text-[#00ff88]" />
                  Leverage
                </span>
                <span className="font-mono font-extrabold text-[#00ff88] bg-[#00ff88]/10 px-2 py-0.5 rounded border border-[#00ff88]/20">
                  {leverage}x
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={leverage}
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#00ff88]"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>1x</span>
                <span>25x</span>
                <span>50x</span>
                <span>75x</span>
                <span>100x</span>
              </div>
            </div>

            {/* TP / SL Advanced inputs */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[10px] text-slate-400 mb-0.5">Take Profit ($)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="Optional"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  className="w-full bg-[#111827] border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-0.5">Stop Loss ($)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="Optional"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  className="w-full bg-[#111827] border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-white font-mono focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {/* Cost Summary Box */}
            <div className="p-2.5 rounded-xl bg-[#090d18] border border-slate-800/80 space-y-1 text-[11px]">
              <div className="flex justify-between text-slate-400">
                <span>Required Margin:</span>
                <span className="font-mono text-white font-bold">${requiredMargin.toFixed(2)} USDT</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Est. Liq. Price:</span>
                <span className="font-mono text-amber-400 font-bold">${Math.max(0, estLiquidation).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Trading Fee (0.05%):</span>
                <span className="font-mono text-slate-300">${estimatedFee.toFixed(3)}</span>
              </div>
            </div>

          </div>

          {/* Place Order Submit Button */}
          <button
            onClick={handlePlaceOrder}
            disabled={isSubmitting}
            className={`w-full mt-3 py-3 rounded-xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
              activeSide === "BUY"
                ? "bg-[#00ff88] hover:bg-[#00e67a] text-black shadow-[0_0_15px_rgba(0,255,136,0.35)]"
                : "bg-[#ff3366] hover:bg-[#e62957] text-white shadow-[0_0_15px_rgba(255,51,102,0.35)]"
            }`}
          >
            {isSubmitting ? (
              <span>Executing Order...</span>
            ) : (
              <span>
                {activeSide === "BUY" ? "Open Long" : "Open Short"} {currentMarket.symbol} ({leverage}x)
              </span>
            )}
          </button>

        </div>

      </div>

      {/* Bottom Panel: Positions & Open Orders Table */}
      <div className="bg-[#0c1220] border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
        
        {/* Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setBottomTab("positions")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                bottomTab === "positions"
                  ? "bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Active Positions ({positions.length})
            </button>
            <button
              onClick={() => setBottomTab("open_orders")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                bottomTab === "open_orders"
                  ? "bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Open Limit Orders ({openOrders.length})
            </button>
          </div>

          <button
            onClick={loadTradingData}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            title="Refresh positions"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tab 1: Positions Table */}
        {bottomTab === "positions" && (
          <div className="overflow-x-auto">
            {positions.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No active open positions. Select a pair above to place your first trade.
              </div>
            ) : (
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                    <th className="pb-2">Pair</th>
                    <th className="pb-2">Side</th>
                    <th className="pb-2">Size</th>
                    <th className="pb-2">Entry Price</th>
                    <th className="pb-2">Margin</th>
                    <th className="pb-2">Liq. Price</th>
                    <th className="pb-2">Unrealized P&L</th>
                    <th className="pb-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {positions.map((pos) => {
                    const isLong = pos.side === "LONG";
                    const liveMarket = markets.find(m => m.pair === pos.symbol);
                    const markPrice = liveMarket ? liveMarket.price : pos.entryPrice;
                    const diff = isLong ? (markPrice - pos.entryPrice) : (pos.entryPrice - markPrice);
                    const livePnl = diff * pos.amount;
                    const pnlPct = (livePnl / (pos.margin || 1)) * 100;
                    const isProfit = livePnl >= 0;

                    return (
                      <tr key={pos.id} className="hover:bg-slate-800/40">
                        <td className="py-3 font-sans font-bold text-white">{pos.symbol}</td>
                        <td className="py-3">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                              isLong ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                            }`}
                          >
                            {pos.side} {pos.leverage}x
                          </span>
                        </td>
                        <td className="py-3 text-slate-200">{pos.amount}</td>
                        <td className="py-3 text-slate-200">${Number(pos.entryPrice).toLocaleString()}</td>
                        <td className="py-3 text-slate-200">${Number(pos.margin).toFixed(2)}</td>
                        <td className="py-3 text-amber-400 font-semibold">${Number(pos.liquidationPrice).toLocaleString()}</td>
                        <td className="py-3">
                          <span className={`font-bold ${isProfit ? "text-emerald-400" : "text-rose-400"}`}>
                            {isProfit ? "+" : ""}${livePnl.toFixed(2)} ({isProfit ? "+" : ""}{pnlPct.toFixed(2)}%)
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleClosePosition(pos.id)}
                            className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-sans font-semibold transition-colors cursor-pointer"
                          >
                            Close Position
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Open Orders */}
        {bottomTab === "open_orders" && (
          <div className="overflow-x-auto">
            {openOrders.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No open limit orders pending execution.
              </div>
            ) : (
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                    <th className="pb-2">Order ID</th>
                    <th className="pb-2">Pair</th>
                    <th className="pb-2">Side</th>
                    <th className="pb-2">Order Price</th>
                    <th className="pb-2">Amount</th>
                    <th className="pb-2">Total USDT</th>
                    <th className="pb-2">Leverage</th>
                    <th className="pb-2 text-right">Cancel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {openOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-800/40">
                      <td className="py-3 text-slate-400">{ord.id.substring(0, 8)}...</td>
                      <td className="py-3 font-sans font-bold text-white">{ord.symbol}</td>
                      <td className="py-3">
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                            ord.side === "BUY" ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                          }`}
                        >
                          {ord.side}
                        </span>
                      </td>
                      <td className="py-3 text-slate-200">${Number(ord.price).toLocaleString()}</td>
                      <td className="py-3 text-slate-200">{ord.amount}</td>
                      <td className="py-3 text-slate-200">${Number(ord.totalUsdt).toFixed(2)}</td>
                      <td className="py-3 text-[#00e5ff] font-bold">{ord.leverage}x</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleCancelOrder(ord.id)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 rounded-lg text-xs font-sans transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>

    </div>
  );
}

export default function TradePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400 text-xs">Loading Trading Terminal...</div>}>
      <TradeContent />
    </Suspense>
  );
}
