"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Headphones,
  ShieldCheck,
  Zap,
  AlertTriangle,
  RefreshCw,
  Copy,
  CheckCircle2,
  ExternalLink,
  Clock,
  XCircle,
  FileText
} from "lucide-react";
import Link from "next/link";
import DepositModal from "@/components/modals/DepositModal";

interface Transaction {
  id: string;
  type: string;
  asset: string;
  amount: number;
  fee: number;
  status: string;
  network?: string;
  address?: string;
  txHash?: string;
  description?: string;
  createdAt: string;
}

export default function WalletPage() {
  const { user, refreshUserData } = useAuth();
  const [walletData, setWalletData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  // Withdrawal form state
  const [withdrawAsset, setWithdrawAsset] = useState("USDT");
  const [withdrawNetwork, setWithdrawNetwork] = useState("TRC20");
  const [withdrawAddress, setWithdrawAddress] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMsg, setWithdrawMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSubmittingWithdraw, setIsSubmittingWithdraw] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
        setWalletData(data);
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

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    const num = Number(withdrawAmount);
    if (!num || num < 20) {
      setWithdrawMsg({ type: "error", text: "Minimum withdrawal amount is 20.00 USDT." });
      return;
    }
    if (!withdrawAddress.trim()) {
      setWithdrawMsg({ type: "error", text: "Please enter your recipient wallet address." });
      return;
    }

    setIsSubmittingWithdraw(true);
    setWithdrawMsg(null);

    try {
      const res = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          asset: withdrawAsset,
          network: withdrawNetwork,
          address: withdrawAddress,
          amount: num,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setWithdrawMsg({ type: "success", text: data.message });
        setWithdrawAddress("");
        setWithdrawAmount("");
        await refreshUserData();
        await fetchWallet();
      } else {
        setWithdrawMsg({ type: "error", text: data.error || "Withdrawal failed." });
      }
    } catch (err: any) {
      setWithdrawMsg({ type: "error", text: err.message || "Failed to submit withdrawal." });
    } finally {
      setIsSubmittingWithdraw(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const totalEquity = user ? Number(user.usdtBalance) + Number(user.lockedMargin) : 24850.50;
  const availableBal = user ? Number(user.usdtBalance) : 21450.50;
  const lockedMargin = user ? Number(user.lockedMargin) : 3400.00;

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
              <h1 className="text-2xl font-extrabold text-white">Assets &amp; Multi-Currency Wallet</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Institutional cold-custody asset vault, OTC direct deposit desk, and withdrawal security audit
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowDepositModal(true)}
              className="px-4 py-2 rounded-xl bg-[#00ff88] text-black font-extrabold text-xs shadow-[0_0_15px_rgba(0,255,136,0.3)] hover:bg-[#00e67a] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
              Deposit (Live Support)
            </button>
            <button
              onClick={() => setShowWithdrawModal(true)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowDownLeft className="w-4 h-4 text-rose-400" />
              Withdraw USDT
            </button>
            <button
              onClick={fetchWallet}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-[#00ff88]" : ""}`} />
            </button>
          </div>
        </div>

        {/* 1. Deposit Notice Banner as requested */}
        <div className="relative bg-gradient-to-r from-[#141e34] via-[#0d162a] to-[#0a1020] border border-[#00ff88]/30 rounded-3xl p-6 shadow-xl overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">Instant OTC Deposit Desk Active</h3>
                  <span className="text-[10px] text-[#00ff88] bg-[#00ff88]/10 border border-[#00ff88]/30 px-2 py-0.5 rounded-full font-bold">
                    Zero Fees
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                  Automated card deposits are currently under compliance gateway upgrade. 
                  <strong className="text-white"> To make an instant deposit via USDT (TRC20, ERC20, BEP20) or wire transfer</strong>, connect directly with our 24/7 VIP Concierge Desk for verified escrow wallet assignment.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <Link
                href="/support?topic=deposit"
                className="w-full md:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-extrabold text-xs shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-2 text-center"
              >
                <Headphones className="w-4 h-4" />
                Open Live Support for Deposit
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Total Balances Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-[#0c1220] border border-slate-800 space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-[#00ff88]" />
              Total Equity Value (USD)
            </span>
            <div className="text-3xl font-mono font-black text-white">
              ${totalEquity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-slate-400 font-normal ml-1">USDT</span>
            </div>
            <span className="text-xs text-slate-400 font-mono block">
              ≈ {(totalEquity / 68940).toFixed(4)} BTC
            </span>
          </div>

          <div className="p-6 rounded-3xl bg-[#0c1220] border border-slate-800 space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Available for Trade &amp; Withdrawal
            </span>
            <div className="text-3xl font-mono font-black text-emerald-400">
              ${availableBal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-xs text-slate-400 block">
              Instant Margin Capacity
            </span>
          </div>

          <div className="p-6 rounded-3xl bg-[#0c1220] border border-slate-800 space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              In-Orders &amp; Locked Margin
            </span>
            <div className="text-3xl font-mono font-black text-amber-400">
              ${lockedMargin.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-xs text-slate-400 block">
              Active Trade Collateral
            </span>
          </div>
        </div>

        {/* 3. Assets Breakdown Table */}
        <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Asset Allocations</h3>
            <span className="text-xs text-slate-400">4 Assets Supported</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                  <th className="pb-3">Asset</th>
                  <th className="pb-3">Network</th>
                  <th className="pb-3">Free Balance</th>
                  <th className="pb-3">In Orders</th>
                  <th className="pb-3">Total Units</th>
                  <th className="pb-3">Estimated USD Value</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {(walletData?.assets || [
                  { asset: "USDT", name: "Tether USD", network: "TRC20 / ERC20", freeBalance: availableBal, inOrders: lockedMargin, total: totalEquity, usdValue: totalEquity, color: "#26A17B" },
                  { asset: "BTC", name: "Bitcoin", network: "Bitcoin Core", freeBalance: 0.125, inOrders: 0, total: 0.125, usdValue: 8617.5, color: "#F7931A" },
                  { asset: "ETH", name: "Ethereum", network: "ERC20", freeBalance: 1.45, inOrders: 0, total: 1.45, usdValue: 5133.29, color: "#627EEA" },
                  { asset: "SOL", name: "Solana", network: "Solana SPL", freeBalance: 18.2, inOrders: 0, total: 18.2, usdValue: 3546.27, color: "#14F195" },
                ]).map((item: any) => (
                  <tr key={item.asset} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          style={{ backgroundColor: item.color || "#334155" }}
                        >
                          {item.asset}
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
                        <button
                          onClick={() => setShowDepositModal(true)}
                          className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          Deposit
                        </button>
                        <button
                          onClick={() => {
                            setWithdrawAsset(item.asset);
                            setShowWithdrawModal(true);
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          Withdraw
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Transactions Audit History Table */}
        <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Transaction Records</h3>
            <span className="text-xs text-slate-400">Database Ledger</span>
          </div>

          <div className="overflow-x-auto">
            {(!walletData?.transactions || walletData.transactions.length === 0) ? (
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
                  {walletData.transactions.map((tx: Transaction) => {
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
                            {new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </td>
                        <td className="py-3.5 font-sans font-bold">
                          <span className={`text-[10px] px-2 py-0.5 rounded ${
                            tx.type === "DEPOSIT" ? "bg-emerald-500/20 text-emerald-400" :
                            tx.type === "WITHDRAWAL" ? "bg-rose-500/20 text-rose-400" :
                            "bg-blue-500/20 text-blue-400"
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="py-3.5 font-bold">
                          <span className={isPositive ? "text-emerald-400" : "text-rose-400"}>
                            {isPositive ? "+" : ""}{Number(tx.amount).toFixed(2)} {tx.asset}
                          </span>
                        </td>
                        <td className="py-3.5 text-slate-300 font-sans">
                          {tx.network || "INTERNAL"} {tx.address ? `(${tx.address.substring(0, 8)}...)` : ""}
                        </td>
                        <td className="py-3.5 text-slate-400 text-[11px] font-sans max-w-xs truncate">
                          {tx.description || "—"}
                        </td>
                        <td className="py-3.5 text-right font-sans">
                          <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${statusBadge}`}>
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

      {/* Deposit Modal */}
      {showDepositModal && (
        <DepositModal isOpen={showDepositModal} onClose={() => setShowDepositModal(false)} />
      )}

      {/* Withdrawal Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md bg-[#0f172a] border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ArrowDownLeft className="w-5 h-5 text-rose-400" />
                <h3 className="text-base font-bold text-white">Withdraw Funds (USDT)</h3>
              </div>
              <button
                onClick={() => setShowWithdrawModal(false)}
                className="text-slate-400 hover:text-white"
              >
                &times;
              </button>
            </div>

            {withdrawMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  withdrawMsg.type === "success"
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                }`}
              >
                {withdrawMsg.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                <span>{withdrawMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleWithdrawSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Select Transfer Network</label>
                <div className="grid grid-cols-3 gap-2">
                  {["TRC20", "ERC20", "BEP20"].map((net) => (
                    <button
                      key={net}
                      type="button"
                      onClick={() => setWithdrawNetwork(net)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        withdrawNetwork === net
                          ? "bg-[#00ff88]/20 border-[#00ff88] text-[#00ff88]"
                          : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                      }`}
                    >
                      {net}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Destination USDT Wallet Address</label>
                <input
                  type="text"
                  required
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  placeholder="e.g. TX7NqQ9xL44Rk... or 0x..."
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <label className="text-slate-300 font-medium">Withdrawal Amount (USDT)</label>
                  <span>Available: ${availableBal.toFixed(2)}</span>
                </div>
                <input
                  type="number"
                  step="any"
                  required
                  min="20"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Min. 20.00"
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] space-y-1 text-slate-400">
                <div className="flex justify-between">
                  <span>Network Gas Fee:</span>
                  <span className="font-mono text-white">$2.00 USDT</span>
                </div>
                <div className="flex justify-between">
                  <span>You will receive:</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    ${Math.max(0, (Number(withdrawAmount) || 0) - 2).toFixed(2)} USDT
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingWithdraw}
                  className="flex-1 py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs shadow-lg transition-all cursor-pointer"
                >
                  {isSubmittingWithdraw ? "Submitting Request..." : "Confirm & Submit Withdrawal"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="py-3 px-4 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
