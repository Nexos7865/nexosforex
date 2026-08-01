"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Wallet, ArrowUpRight, ArrowDownLeft, Headphones, RefreshCw, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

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

interface WalletTransaction {
  id: string;
  type: string;
  asset: string;
  amount: number;
  fee: number;
  status: string;
  network: string;
  address?: string;
  txHash?: string;
  description: string;
  createdAt: string;
}

interface WalletData {
  summary: WalletSummary;
  assets: WalletAsset[];
  transactions: WalletTransaction[];
}

export default function WalletPage() {
  const { user, isLoading } = useAuth();
  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadWallet = async () => {
      if (!user?.id) return;
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/wallet?userId=${user.id}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data?.error || "Unable to load wallet data.");
          setWalletData(null);
        } else {
          setWalletData(data as WalletData);
        }
      } catch (err: any) {
        setError(err?.message || "Unable to load wallet data.");
        setWalletData(null);
      } finally {
        setLoading(false);
      }
    };

    loadWallet();
  }, [user?.id]);

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#080c14] flex items-center justify-center text-slate-400 text-sm">
        <div className="flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Loading wallet data...
        </div>
      </div>
    );
  }

  if (!user?.id) {
    return (
      <div className="min-h-screen bg-[#080c14] flex items-center justify-center text-slate-300 px-4">
        <div className="max-w-md text-center bg-[#0d1120] border border-slate-800 rounded-3xl p-8 shadow-xl">
          <h1 className="text-xl font-bold text-white mb-3">Authentication Required</h1>
          <p className="text-sm text-slate-400 mb-6">Please log in to view your wallet and initiate deposits or withdrawals.</p>
          <Link href="/login" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#00ff88] text-black font-semibold text-sm hover:bg-[#00e67a] transition">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-3xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88]">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-white">Wallet Overview</h1>
                <p className="text-sm text-slate-400">Manage your USDT balance, review recent transactions, and request support.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/support?topic=deposit" className="px-4 py-2 rounded-xl bg-[#00ff88] text-black font-semibold text-xs uppercase tracking-[0.08em] shadow-[0_0_12px_rgba(0,255,136,0.25)] hover:bg-[#00e67a] transition">
              <ArrowUpRight className="w-4 h-4" /> Deposit Support
            </Link>
            <Link href="/support?topic=withdrawal" className="px-4 py-2 rounded-xl bg-slate-800 text-white font-semibold text-xs uppercase tracking-[0.08em] border border-slate-700 hover:bg-slate-700 transition flex items-center gap-2">
              <ArrowDownLeft className="w-4 h-4 text-rose-400" /> Withdrawal Support
            </Link>
          </div>
        </div>

        {error ? (
          <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-100">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4" />
              Wallet Error
            </div>
            <p className="mt-2 text-slate-200">{error}</p>
          </div>
        ) : null}

        <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-6">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-[#0c1220] p-6 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-[0.2em] text-slate-400">Net Equity</span>
                  <div className="mt-3 text-4xl font-mono font-black text-white">
                    ${walletData?.summary.totalEquity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Total wallet equity, including available balance and locked margin.</p>
                </div>
                <div className="grid gap-3 w-full md:w-auto text-sm">
                  <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
                    <div className="text-slate-400 text-[11px] uppercase tracking-[0.16em]">Available Balance</div>
                    <div className="mt-2 text-white font-semibold text-lg">${walletData?.summary.availableBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  </div>
                  <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
                    <div className="text-slate-400 text-[11px] uppercase tracking-[0.16em]">Locked Margin</div>
                    <div className="mt-2 text-amber-400 font-semibold text-lg">${walletData?.summary.lockedMargin.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-[#0c1220] p-6 shadow-xl">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-white">Asset Breakdown</h2>
                  <p className="text-sm text-slate-400">View your current USDT, BTC, ETH, and SOL exposure.</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  <Clock className="w-3.5 h-3.5" /> Updated Real-Time
                </span>
              </div>

              <div className="grid gap-4">
                {walletData?.assets.map((asset) => (
                  <div key={asset.asset} className="rounded-3xl border border-slate-800 bg-[#08101f] p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-3xl flex items-center justify-center" style={{ backgroundColor: asset.color + "22" }}>
                        <span className="text-xl font-bold" style={{ color: asset.color }}>{asset.icon}</span>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{asset.asset}</div>
                        <div className="text-[11px] text-slate-500">{asset.name}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-slate-400">Free Balance</div>
                      <div className="mt-1 text-white font-semibold">{asset.freeBalance.toFixed(4)}</div>
                      <div className="text-xs text-slate-500">${asset.usdValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-[#0c1220] p-6 shadow-xl">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-white">Wallet Summary</h2>
                  <p className="text-sm text-slate-400">Snapshot of your current account status.</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  {user?.kycStatus === "verified" ? "KYC Verified" : "KYC " + (user?.kycStatus || "unknown")}
                </span>
              </div>

              <div className="space-y-4 text-sm text-slate-300">
                <div className="rounded-3xl bg-[#08101f] border border-slate-800 p-4">
                  <div className="text-slate-400 text-[11px] uppercase tracking-[0.16em]">Referral Code</div>
                  <div className="mt-2 text-white font-semibold">{user?.myReferralCode || "N/A"}</div>
                </div>
                <div className="rounded-3xl bg-[#08101f] border border-slate-800 p-4">
                  <div className="text-slate-400 text-[11px] uppercase tracking-[0.16em]">Email</div>
                  <div className="mt-2 text-white font-semibold">{user?.email}</div>
                </div>
                <div className="rounded-3xl bg-[#08101f] border border-slate-800 p-4">
                  <div className="text-slate-400 text-[11px] uppercase tracking-[0.16em]">Account Status</div>
                  <div className="mt-2 text-white font-semibold capitalize">{user?.status || "active"}</div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-[#0c1220] p-6 shadow-xl">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-white">Recent Transactions</h2>
                  <p className="text-sm text-slate-400">Latest ledger activity from your wallet.</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {walletData?.transactions.length || 0} records
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="text-slate-500 uppercase text-[10px] tracking-[0.18em] border-b border-slate-800">
                      <th className="py-3 pr-3">Transaction</th>
                      <th className="py-3 pr-3">Amount</th>
                      <th className="py-3 pr-3">Network</th>
                      <th className="py-3 pr-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {walletData?.transactions.slice(0, 8).map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-900/50">
                        <td className="py-3 pr-3 text-slate-200">
                          <div className="font-semibold">{tx.type}</div>
                          <div className="text-[11px] text-slate-500">{new Date(tx.createdAt).toLocaleDateString()}</div>
                        </td>
                        <td className={`py-3 pr-3 font-semibold ${tx.amount >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                          {tx.amount >= 0 ? "+" : ""}{tx.amount.toFixed(4)} {tx.asset}
                        </td>
                        <td className="py-3 pr-3 text-slate-400">{tx.network}</td>
                        <td className="py-3 pr-3 text-slate-400 uppercase tracking-[0.12em]">{tx.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
