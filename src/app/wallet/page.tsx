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
  CheckCircle2,
  Clock,
  FileText
} from "lucide-react";
import Link from "next/link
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

  const fetchW } = useAuth();
  const [walletData, setWalletData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() } = useAuth();
  const [walletData, setWalletData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(trueter justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88]">
                <Wallet className="w-4 h-4" />
              </div>
                href="/support?topic=deposit"
                className="w-full md:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-extrabold text-xs shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-2 text-center"
              >
                <Headphones className="w-4 h-4" />
                Contact Deposit Desk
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
            <Link
              href="/support?topic=deposit"
              className="px-4 py-2 rounded-xl bg-[#00ff88] text-black font-extrabold text-xs shadow-[0_0_15px_rgba(0,255,136,0.3)] hover:bg-[#00e67a] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
              Deposit Desk
            </Link>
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
             Link
              href="/support?topic=deposit"
              className="px-4 py-2 rounded-xl bg-[#00ff88] text-black font-extrabold text-xs shadow-[0_0_15px_rgba(0,255,136,0.3)] hover:bg-[#00e67a] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
              Deposit Desk
            </Link>
            <Link
              href="/support?topic=withdrawal"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowDownLeft className="w-4 h-4 text-rose-400" />
              Withdrawal Desk
            </Link    <Link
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
                        </Linkstatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}VIP Deposit Desk</h3>
                  <span className="text-[10px] text-[#00ff88] bg-[#00ff88]/10 border border-[#00ff88]/30 px-2 py-0.5 rounded-full font-bold">
                    Admin Controlled
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                  💎 VIP Deposit Desk - Please contact our 24/7 Live Support to request a deposit. Our broker team will provide you with a secure wallet address and process your deposit manually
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
              </Contact Deposit Desk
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
              </div>Link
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
                        </Link