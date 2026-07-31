"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_MARKETS, MarketTicker } from "@/lib/market-data";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  FileText,
  ShieldCheck,
  Zap,
  Activity,
  DollarSign,
  PieChart,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Search,
  CheckCircle2,
  Lock,
  Headphones,
  Users
} from "lucide-react";
import DepositModal from "@/components/modals/DepositModal";

export default function DashboardPage() {
  const { user, quickDemoLogin } = useAuth();
  const [markets, setMarkets] = useState<MarketTicker[]>(DEFAULT_MARKETS);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(false);
  const [marketFilter, setMarketFilter] = useState<"all" | "crypto" | "forex" | "commodity">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [recentPositions, setRecentPositions] = useState<any[]>([]);

  // Fetch live market rates
  const fetchPrices = async () => {
    setIsLoadingMarkets(true);
    try {
      const res = await fetch("/api/market/prices");
      if (res.ok) {
        const data = await res.json();
        if (data.markets) {
          setMarkets(data.markets);
        }
      }
    } catch (err) {
      console.warn("Market fetch fallback", err);
    } finally {
      setIsLoadingMarkets(false);
    }
  };

  // Fetch active positions for portfolio preview
  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    async function loadPositions() {
      try {
        const res = await fetch(`/api/positions?userId=${user?.id}`);
        if (res.ok) {
          const data = await res.json();
          setRecentPositions(data.positions || []);
        }
      } catch (err) {}
    }
    loadPositions();
  }, [user?.id]);

  // Filtered markets
  const filteredMarkets = markets.filter((m) => {
    const matchesTab = marketFilter === "all" || m.type === marketFilter;
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.symbol.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  // Calculate live portfolio statistics
  const totalBalance = user ? Number(user.usdtBalance) + Number(user.lockedMargin) : 24850.50;
  const availableBalance = user ? Number(user.usdtBalance) : 21450.50;
  const lockedMargin = user ? Number(user.lockedMargin) : 3400.00;
  const unrealizedPnlTotal = recentPositions.reduce((acc, curr) => acc + (Number(curr.unrealizedPnl) || 0), 919.70);
  const pnlPercent = (unrealizedPnlTotal / (lockedMargin || 1)) * 100;

  return (
    <div className="min-h-screen bg-[#080c14] pb-20 text-slate-100">
      
      {/* Top Banner for non-logged in or quick onboarding */}
      {!user && (
        <div className="bg-gradient-to-r from-[#00ff88]/15 via-[#00e5ff]/10 to-transparent border-b border-[#00ff88]/30 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88] pulse-dot" />
              <p className="text-xs font-semibold text-slate-200">
                🚀 <strong className="text-[#00ff88]">NexosForex Demo Station:</strong> Experience real-time institutional crypto & forex trading with $25,000 credit.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => quickDemoLogin("user")}
                className="px-3 py-1 text-xs font-bold bg-[#00ff88] text-black rounded-lg hover:bg-[#00e67a] shadow-[0_0_12px_rgba(0,255,136,0.3)] transition-all cursor-pointer"
              >
                1-Click Trader Access
              </button>
              <Link
                href="/auth?mode=register"
                className="px-3 py-1 text-xs font-semibold bg-slate-800 text-slate-200 rounded-lg hover:bg-slate-700 transition-colors"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">

        {/* 1. Header & User Greeting Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Institutional <span className="text-[#00ff88]">Terminal</span>
              </h1>
              <span className="bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/30 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">
                CoinGecko Live
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Welcome back, <strong className="text-slate-200">{user ? user.fullName || user.username : "Guest Trader"}</strong> &bull; Ultra-low spread market execution active
            </p>
          </div>

          {/* Quick Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/trade"
              className="px-4 py-2 rounded-xl bg-[#00ff88] text-black font-bold text-xs shadow-[0_0_15px_rgba(0,255,136,0.35)] hover:bg-[#00e67a] transition-all flex items-center gap-1.5"
            >
              <TrendingUp className="w-4 h-4" />
              Open Trading Terminal
            </Link>
            <button
              onClick={() => setShowDepositModal(true)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4 text-[#00ff88]" />
              Deposit Funds
            </button>
            <Link
              href="/wallet"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Wallet className="w-4 h-4 text-[#00e5ff]" />
              Wallet
            </Link>
          </div>
        </div>

        {/* 2. Portfolio Card + Quick Stats Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Portfolio Overview Card */}
          <div className="lg:col-span-2 relative bg-gradient-to-br from-[#0e1628] via-[#0d1322] to-[#0a0f1d] border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#00ff88]/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
              
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                    <PieChart className="w-4 h-4 text-[#00ff88]" />
                    Total Net Portfolio Value
                  </span>
                  <div className="flex items-baseline gap-3 mt-1.5">
                    <span className="text-3xl sm:text-4xl font-mono font-black text-white">
                      ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">USDT</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] uppercase font-bold text-slate-400 block">24h Net P&L</span>
                  <div className="flex items-center justify-end gap-1.5 mt-1 font-mono font-bold text-sm text-emerald-400">
                    <TrendingUp className="w-4 h-4" />
                    +${unrealizedPnlTotal.toFixed(2)} (+{pnlPercent.toFixed(2)}%)
                  </div>
                </div>
              </div>

              {/* Balance Breakdown Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Available Balance</span>
                  <span className="text-sm sm:text-base font-mono font-bold text-slate-100 block mt-0.5">
                    ${availableBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">In-Trade Margin</span>
                  <span className="text-sm sm:text-base font-mono font-bold text-amber-400 block mt-0.5">
                    ${lockedMargin.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">BTC Equivalent</span>
                  <span className="text-sm sm:text-base font-mono font-bold text-[#00e5ff] block mt-0.5">
                    {(totalBalance / (markets[0]?.price || 68940)).toFixed(4)} BTC
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">KYC Status</span>
                  <span className="text-sm sm:text-base font-bold text-emerald-400 block mt-0.5 capitalize">
                    {user?.kycStatus === "verified" ? "Verified ✓" : user?.kycStatus || "Not Submitted"}
                  </span>
                </div>
              </div>

              {/* Navigation Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800/60">
                <button
                  onClick={() => setShowDepositModal(true)}
                  className="flex-1 min-w-[130px] py-2.5 px-4 rounded-xl bg-[#00ff88] text-black font-bold text-xs hover:bg-[#00e67a] shadow-[0_0_12px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Deposit (VIP Desk)
                </button>
                <Link
                  href="/wallet"
                  className="flex-1 min-w-[130px] py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowDownLeft className="w-4 h-4 text-rose-400" />
                  Withdraw Funds
                </Link>
                <Link
                  href="/orders"
                  className="flex-1 min-w-[130px] py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4 text-[#00e5ff]" />
                  Order History
                </Link>
              </div>

            </div>
          </div>

          {/* Quick Stats & Market Highlights */}
          <div className="bg-[#0b101d] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#00ff88]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Trading Performance</h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Live Sync</span>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
                <span className="text-xs text-slate-400">24h Global Volume</span>
                <span className="text-sm font-mono font-bold text-slate-100">$184.5 Billion</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
                <span className="text-xs text-slate-400">Open Long/Short Positions</span>
                <span className="text-sm font-mono font-bold text-[#00ff88]">
                  {recentPositions.length || 3} Active Trades
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
                <span className="text-xs text-slate-400">Max Available Leverage</span>
                <span className="text-sm font-mono font-bold text-[#00e5ff]">100x Multiplier</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
                <span className="text-xs text-slate-400">Execution Speed</span>
                <span className="text-sm font-mono font-bold text-emerald-400">&lt; 15 ms ultra-low</span>
              </div>
            </div>

            <Link
              href="/trade"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 border border-slate-700 transition-colors"
            >
              <span>Launch Full Pro Terminal</span>
              <ChevronRight className="w-4 h-4 text-[#00ff88]" />
            </Link>
          </div>

        </div>

        {/* 3. Live Crypto & Forex Grid (Top 10+ Cryptos from CoinGecko API) */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Live Market Rates
                </h2>
                <span className="text-[10px] text-[#00ff88] bg-[#00ff88]/10 px-2 py-0.5 rounded-full border border-[#00ff88]/20 font-bold">
                  Real-time Quotes
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Top cryptocurrencies, spot Gold, and major Forex pairs updated continuously
              </p>
            </div>

            {/* Filter Tabs & Search */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search BTC, ETH, Gold..."
                  className="bg-[#0e1628] border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88] w-44"
                />
              </div>

              <div className="flex items-center bg-[#0e1628] p-1 rounded-xl border border-slate-800 text-xs font-medium">
                {(["all", "crypto", "forex", "commodity"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setMarketFilter(tab)}
                    className={`px-3 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                      marketFilter === tab
                        ? "bg-[#00ff88] text-black font-bold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <button
                onClick={fetchPrices}
                disabled={isLoadingMarkets}
                className="p-2 rounded-xl bg-[#0e1628] border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Refresh market prices"
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingMarkets ? "animate-spin text-[#00ff88]" : ""}`} />
              </button>
            </div>
          </div>

          {/* Crypto Cards Responsive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredMarkets.map((market) => {
              const isPos = market.change24h >= 0;
              return (
                <div
                  key={market.id}
                  className="group relative bg-[#0d1424] hover:bg-[#111b30] border border-slate-800 hover:border-[#00ff88]/40 rounded-2xl p-4 transition-all duration-200 shadow-lg flex flex-col justify-between space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm shadow-md"
                        style={{ backgroundColor: market.iconBg || "#334155" }}
                      >
                        {market.symbol.substring(0, 3)}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-white group-hover:text-[#00ff88] transition-colors">
                          {market.name}
                        </h4>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <span className="font-semibold text-slate-300">{market.pair}</span>
                          <span className="text-[10px] uppercase px-1 rounded bg-slate-800 text-slate-400 font-mono">
                            {market.type}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-lg flex items-center gap-0.5 ${
                        isPos
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      {isPos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {isPos ? "+" : ""}{market.change24h}%
                    </span>
                  </div>

                  {/* Price & Mini Stats */}
                  <div className="space-y-1">
                    <div className="text-xl font-mono font-black text-white">
                      ${market.price < 1 ? market.price.toFixed(4) : market.price.toLocaleString(undefined, { minimumFractionDigits: market.decimalPlaces, maximumFractionDigits: market.decimalPlaces })}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>24h Vol: <strong className="text-slate-300 font-mono">{market.volume24h}</strong></span>
                      {market.marketCap && (
                        <span>Cap: <strong className="text-slate-300 font-mono">{market.marketCap}</strong></span>
                      )}
                    </div>
                  </div>

                  {/* Action Link to Trade Terminal */}
                  <Link
                    href={`/trade?pair=${encodeURIComponent(market.pair)}`}
                    className="w-full py-2 px-3 rounded-xl bg-slate-800/80 group-hover:bg-[#00ff88] text-slate-200 group-hover:text-black font-bold text-xs transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Trade {market.symbol}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Open Positions Preview & Quick Access to Features */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Active Positions Tracker */}
          <div className="lg:col-span-2 bg-[#0b101d] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#00ff88]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Active Positions ({recentPositions.length || 3})
                </h3>
              </div>
              <Link href="/trade" className="text-xs text-[#00ff88] hover:underline flex items-center gap-1 font-semibold">
                Manage in Terminal &rarr;
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="pb-2">Pair / Side</th>
                    <th className="pb-2">Size / Leverage</th>
                    <th className="pb-2">Entry Price</th>
                    <th className="pb-2">Margin</th>
                    <th className="pb-2 text-right">Unrealized P&L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 font-mono">
                  {(recentPositions.length > 0 ? recentPositions : [
                    { id: "1", symbol: "BTC/USDT", side: "LONG", amount: 0.25, leverage: 20, entryPrice: 68450, margin: 855.62, unrealizedPnl: 350.00, pnlPercentage: 40.90 },
                    { id: "2", symbol: "ETH/USDT", side: "LONG", amount: 3.5, leverage: 15, entryPrice: 3480, margin: 812.00, unrealizedPnl: 403.20, pnlPercentage: 49.65 },
                    { id: "3", symbol: "XAU/USD", side: "LONG", amount: 5.0, leverage: 50, entryPrice: 2645.5, margin: 264.55, unrealizedPnl: 166.50, pnlPercentage: 62.94 },
                  ]).map((pos) => {
                    const isProfit = Number(pos.unrealizedPnl) >= 0;
                    return (
                      <tr key={pos.id} className="hover:bg-slate-800/40">
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white font-sans">{pos.symbol}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                              pos.side === "LONG" ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                            }`}>
                              {pos.side}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 text-slate-300">
                          {pos.amount} &bull; <span className="text-[#00e5ff] font-bold">{pos.leverage}x</span>
                        </td>
                        <td className="py-3 text-slate-300">${Number(pos.entryPrice).toLocaleString()}</td>
                        <td className="py-3 text-slate-300">${Number(pos.margin).toFixed(2)}</td>
                        <td className="py-3 text-right">
                          <span className={`font-bold ${isProfit ? "text-emerald-400" : "text-rose-400"}`}>
                            {isProfit ? "+" : ""}${Number(pos.unrealizedPnl).toFixed(2)} ({isProfit ? "+" : ""}{pos.pnlPercentage}%)
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Ecosystem Hub */}
          <div className="space-y-4">
            {/* KYC Status Card */}
            <div className="p-5 rounded-3xl bg-[#0d1424] border border-slate-800 flex items-start gap-3.5 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white">KYC Verification</h4>
                <p className="text-[11px] text-slate-400">
                  Verify your identity for higher withdrawal limits and instant OTC trading.
                </p>
                <Link href="/kyc" className="text-xs text-[#00ff88] font-bold hover:underline inline-block pt-1">
                  Complete Verification &rarr;
                </Link>
              </div>
            </div>

            {/* Referral / Invite Card */}
            <div className="p-5 rounded-3xl bg-[#0d1424] border border-slate-800 flex items-start gap-3.5 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88] shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white">VIP Invitation Program</h4>
                <p className="text-[11px] text-slate-400">
                  Invite friends with code <strong className="text-white font-mono">{user?.myReferralCode || "NEXOS2026"}</strong> to earn 25% commission.
                </p>
                <Link href="/referral" className="text-xs text-[#00ff88] font-bold hover:underline inline-block pt-1">
                  Share &amp; Earn Rewards &rarr;
                </Link>
              </div>
            </div>

            {/* 24/7 VIP Live Support Banner */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-[#121c33] to-[#0d1424] border border-[#00ff88]/30 flex items-start gap-3.5 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-[#00ff88]/20 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88] shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white">24/7 VIP Broker Desk</h4>
                <p className="text-[11px] text-slate-400">
                  Direct OTC deposits, leverage questions & institutional guidance.
                </p>
                <Link href="/support" className="text-xs text-[#00ff88] font-bold hover:underline inline-block pt-1">
                  Launch Live Support &rarr;
                </Link>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <DepositModal isOpen={showDepositModal} onClose={() => setShowDepositModal(false)} />
      )}

    </div>
  );
}
