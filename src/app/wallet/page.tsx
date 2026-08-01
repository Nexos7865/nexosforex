"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Wallet, ArrowUpRight, ArrowDownLeft, Headphones, ShieldCheck, Zap, RefreshCw, CircleCheck as CheckCircle2, Clock, TriangleAlert as AlertTriangle } from "lucide-react";
import Link from "next/link";

interface WalletSummary {
  totalEquity: number;
  availableBalance: number;
  lockedMargin: number;
  btcEquivalent: number;
  kycStatus: string;
}

interface WalletAsset {
  asset: string;
  name: string;
  network: string;
  freeBalance: number;
  inOrders: number;
  total: number;
  usdValue: number;
  icon: string;
  color: string;
}

interface Transaction {
  id: string;
  type: string;
  asset: string;
  amount: number;
  fee: number;
  status: string;
  network: string | null;
  address: string | null;
  txHash: string | null;
  description: string | null;
  createdAt: string;
}

export default function WalletPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [assets, setAssets] = useState<WalletAsset[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWallet = async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`/api/wallet?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary || null);
        setAssets(data.assets || []);
        setTransactions(data.transactions || []);
      }
    } catch (err) {
      console.error("Wallet fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, [user?.id]);

  const totalEquity = summary?.totalEquity ?? 0;
  const availableBalance = summary?.availableBalance ?? 0;
  const lockedMargin = summary?.lockedMargin ?? 0;

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88]">
                <Wallet className="w-4 h-4" />
              </div>
              <h1 className="text-2xl font-extrabold text-white">Wallet &amp; OTC Deposit Desk</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              All deposits and withdrawals are processed manually by our 24/7 VIP broker desk
            </p>
          </div>

          <button
            onClick={fetchWallet}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-[#00ff88]" : ""}`} />
            Refresh Balances
          </button>
        </div>

        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-[#0c1220] border border-slate-800 space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-[#00ff88]" />
              Total Equity Value
            </span>
            <div className="text-3xl font-mono font-black text-white">
              ${totalEquity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-slate-400 font-normal ml-1">USDT</span>
            </div>
            <span className="text-xs text-slate-400 font-mono block">
              ≈ {(summary?.btcEquivalent ?? 0).toFixed(6)} BTC
            </span>
          </div>

          <div className="p-6 rounded-3xl bg-[#0c1220] border border-slate-800 space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#00e5ff]" />
              Available Balance
            </span>
            <div className="text-3xl font-mono font-black text-emerald-400">
              ${availableBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-slate-400 font-normal ml-1">USDT</span>
            </div>
            <span className="text-xs text-slate-400">Ready to trade or withdraw</span>
          </div>

          <div className="p-6 rounded-3xl bg-[#0c1220] border border-slate-800 space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              In-Trade Margin
            </span>
            <div className="text-3xl font-mono font-black text-amber-400">
              ${lockedMargin.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-slate-400 font-normal ml-1">USDT</span>
            </div>
            <span className="text-xs text-slate-400">Locked in open positions</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/support?topic=deposit"
            className="flex-1 px-5 py-4 rounded-2xl bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-extrabold text-sm shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-2 text-center cursor-pointer"
          >
            <ArrowUpRight className="w-5 h-5" />
            Deposit Funds (VIP Desk)
          </Link>
          <Link
            href="/support?topic=withdrawal"
            className="flex-1 px-5 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 transition-colors flex items-center justify-center gap-2 text-center cursor-pointer"
          >
            <ArrowDownLeft className="w-5 h-5 text-rose-400" />
            Withdraw Funds (VIP Desk)
          </Link>
        </div>

        {/* Manual Processing Notice */}
        <div className="relative bg-gradient-to-br from-[#10192e] via-[#0d1424] to-[#090e1a] border border-[#00ff88]/30 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-[#00ff88]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row items-start gap-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">VIP Manual Processing Desk</h3>
                <span className="text-[10px] text-[#00ff88] bg-[#00ff88]/10 border border-[#00ff88]/30 px-2 py-0.5 rounded-full font-bold">
                  Admin Controlled
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                Direct automated deposits and withdrawals are handled manually by our institutional broker team for maximum security. To fund your account or request a payout, please connect with our 24/7 VIP Live Support Desk. A broker will provide a secure escrow wallet address and process your transaction with zero fees.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-[#121c33] border border-slate-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#00ff88]" />
                  <span className="text-xs font-medium text-slate-300">100% Escrow Protected</span>
                </div>
                <div className="p-3 rounded-xl bg-[#121c33] border border-slate-800 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#00e5ff]" />
                  <span className="text-xs font-medium text-slate-300">Instant VIP Crediting</span>
                </div>
                <div className="p-3 rounded-xl bg-[#121c33] border border-slate-800 flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#00ff88]" />
                  <span className="text-xs font-medium text-slate-300">24/7 Broker Support</span>
                </div>
              </div>
              <Link
                href="/support?topic=deposit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00ff88] hover:bg-[#00e67a] text-black font-bold text-xs shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all cursor-pointer mt-2"
              >
                <Headphones className="w-4 h-4" />
                Connect to 24/7 VIP Live Chat
              </Link>
            </div>
          </div>
        </div>

        {/* Asset Breakdown */}
        <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Asset Breakdown</h3>
            <span className="text-xs text-slate-400">{assets.length} Assets</span>
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-slate-500 text-xs">Loading assets...</div>
          ) : assets.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">No assets recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                    <th className="pb-3">Asset</th>
                    <th className="pb-3">Network</th>
                    <th className="pb-3">Free Balance</th>
                    <th className="pb-3">In Orders</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">USD Value</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {assets.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40">
                      <td className="py-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                            style={{ backgroundColor: item.color || "#334155" }}
                          >
                            {item.icon || item.asset.charAt(0)}
                          </div>
                          <div>
                            <span className="font-sans font-bold text-white block">{item.asset}</span>
                            <span className="text-[10px] text-slate-400 font-sans">{item.name}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-slate-300 font-sans">{item.network}</td>
                      <td className="py-4 text-slate-200">{Number(item.freeBalance).toFixed(4)}</td>
                      <td className="py-4 text-amber-400">{Number(item.inOrders).toFixed(4)}</td>
                      <td className="py-4 text-white font-bold">{Number(item.total).toFixed(4)}</td>
                      <td className="py-4 text-emerald-400 font-bold">
                        ${Number(item.usdValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 text-right font-sans">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href="/support?topic=deposit"
                            className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            Deposit
                          </Link>
                          <Link
                            href="/support?topic=withdrawal"
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            Withdraw
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Transaction History */}
        <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Transaction Records</h3>
            <span className="text-xs text-slate-400">Database Ledger</span>
          </div>

          <div className="overflow-x-auto">
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No past transactions recorded yet.
              </div>
            ) : (
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                    <th className="pb-3">Tx ID / Date</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Network / Destination</th>
                    <th className="pb-3">Description</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {transactions.map((tx) => {
                    const isPositive = Number(tx.amount) >= 0;
                    const statusBadge =
                      tx.status === "COMPLETED" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" :
                      tx.status === "PENDING" ? "bg-amber-500/20 text-amber-300 border-amber-500/30" :
                      "bg-rose-500/20 text-rose-300 border-rose-500/30";

                    return (
                      <tr key={tx.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5">
                          <span className="text-slate-300 font-bold block">{tx.id}</span>
                          <span className="text-[10px] text-slate-500 font-sans">
                            {new Date(tx.createdAt).toLocaleString()}
                          </span>
                        </td>
                        <td className="py-3.5 font-sans">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold uppercase">
                            {tx.type.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className={`py-3.5 font-bold ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                          {isPositive ? "+" : ""}${Math.abs(Number(tx.amount)).toFixed(2)}
                        </td>
                        <td className="py-3.5 text-slate-300 font-sans">
                          {tx.network || "—"}
                          {tx.address ? ` • ${tx.address.substring(0, 10)}...` : ""}
                        </td>
                        <td className="py-3.5 text-slate-400 font-sans max-w-xs truncate">
                          {tx.description || "—"}
                        </td>
                        <td className="py-3.5 text-right font-sans">
                          <span className={`text-[10px] px-2 py-0.5 rounded border font-bold uppercase ${statusBadge}`}>
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
