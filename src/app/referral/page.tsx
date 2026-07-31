"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Users,
  Copy,
  CheckCircle2,
  Gift,
  TrendingUp,
  Award,
  Sparkles,
  Share2,
  DollarSign,
  ArrowRight
} from "lucide-react";

export default function ReferralPage() {
  const { user } = useAuth();
  const [refData, setRefData] = useState<any>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    async function loadRef() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/referrals?userId=${user?.id}`);
        if (res.ok) {
          const data = await res.json();
          setRefData(data);
        }
      } catch (err) {
        console.error("Referral fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadRef();
  }, [user?.id]);

  const referralCode = user?.myReferralCode || "NEXOS_ALEX88";
  const referralLink = `https://nexosforex.com/auth?ref=${referralCode}`;

  const copyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const stats = refData?.stats || {
    totalReferred: 2,
    totalEarned: 125.00,
    totalTradingVolume: 231500.00,
    commissionRate: "25%",
    vipTier: "Gold Partner",
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88]">
                <Users className="w-4 h-4" />
              </div>
              <h1 className="text-2xl font-extrabold text-white">VIP Invitation &amp; Affiliate Program</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Invite traders to NexosForex and earn 25% lifetime trading fee commissions and instant $25 bonuses
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1 rounded-xl bg-[#00ff88]/15 border border-[#00ff88]/30 text-[#00ff88] font-bold flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              {stats.vipTier}
            </span>
          </div>
        </div>

        {/* Hero Card with Code & Link */}
        <div className="relative bg-gradient-to-br from-[#10192e] via-[#0d1424] to-[#090e1a] border border-[#00ff88]/30 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00ff88]/10 text-[#00ff88] text-[11px] font-bold border border-[#00ff88]/20">
                <Sparkles className="w-3.5 h-3.5" />
                Exclusive VIP Referral Benefits
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Earn <span className="text-[#00ff88]">25% Lifetime Rebates</span> on Every Trade Your Referees Place
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                When friends register using your Invitation Code, they receive a <strong>$50 Welcome Trading Grant</strong>, and you receive instant cash commissions on all their trade turnover.
              </p>
            </div>

            {/* Share Boxes */}
            <div className="lg:col-span-5 space-y-3 bg-[#080d18] border border-slate-800 p-5 rounded-2xl">
              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-400 mb-1">Your Invitation Code</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-[#121a2d] border border-[#00ff88]/40 rounded-xl px-3.5 py-2 font-mono font-black text-lg text-[#00ff88] tracking-wider">
                    {referralCode}
                  </div>
                  <button
                    onClick={copyCode}
                    className="p-2.5 rounded-xl bg-[#00ff88] hover:bg-[#00e67a] text-black font-bold transition-all cursor-pointer"
                    title="Copy Code"
                  >
                    {copiedCode ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-400 mb-1">Direct Referral Link</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={referralLink}
                    className="flex-1 bg-[#121a2d] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 font-mono truncate focus:outline-none"
                  />
                  <button
                    onClick={copyLink}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors cursor-pointer"
                    title="Copy Link"
                  >
                    {copiedLink ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-1">
            <span className="text-[11px] uppercase font-bold text-slate-400 block">Invited Traders</span>
            <div className="text-2xl font-mono font-black text-white">
              {stats.totalReferred} Users
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-1">
            <span className="text-[11px] uppercase font-bold text-slate-400 block">Total Earnings</span>
            <div className="text-2xl font-mono font-black text-[#00ff88]">
              ${Number(stats.totalEarned).toFixed(2)} USDT
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-1">
            <span className="text-[11px] uppercase font-bold text-slate-400 block">Network Trading Volume</span>
            <div className="text-2xl font-mono font-black text-[#00e5ff]">
              ${Number(stats.totalTradingVolume).toLocaleString()}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-1">
            <span className="text-[11px] uppercase font-bold text-slate-400 block">Rebate Commission</span>
            <div className="text-2xl font-mono font-black text-emerald-400">
              {stats.commissionRate}
            </div>
          </div>
        </div>

        {/* Referred Traders History */}
        <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Referred Traders List</h3>
            <span className="text-xs text-slate-400">Real-time Commissions</span>
          </div>

          <div className="overflow-x-auto">
            {(!refData?.referrals || refData.referrals.length === 0) ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No users joined via your invitation code yet. Share your code above to start earning!
              </div>
            ) : (
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                    <th className="pb-3">Trader Username</th>
                    <th className="pb-3">Commission Earned</th>
                    <th className="pb-3">Trader Volume</th>
                    <th className="pb-3">Date Joined</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {refData.referrals.map((r: any) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 font-sans font-bold text-white">{r.referredUsername}</td>
                      <td className="py-3.5 text-[#00ff88] font-bold">+${Number(r.bonusEarned).toFixed(2)} USDT</td>
                      <td className="py-3.5 text-slate-300">${Number(r.tradingVolume).toLocaleString()}</td>
                      <td className="py-3.5 text-slate-400 font-sans">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 text-right font-sans">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
