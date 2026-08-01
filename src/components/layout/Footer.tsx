import React from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Globe, Zap, Headphones, Activity } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-[#070b14] border-t border-slate-800/80 pt-12 pb-8 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#00ff88] to-[#00b4d8] flex items-center justify-center font-black text-black text-lg">
                N
              </div>
              <span className="font-extrabold text-base tracking-tight text-white">
                NEXOS<span className="text-[#00ff88]">FOREX</span>
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Next-generation multi-asset broker terminal delivering ultra-low latency execution across Forex, Crypto derivatives, and Global Commodities.
            </p>
            <div className="flex items-center gap-3 pt-2 text-[#00ff88] text-[11px] font-semibold">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#00ff88] pulse-dot" />
                99.99% Engine Uptime
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Trading Markets</h4>
            <ul className="space-y-2 text-[11px]">
              <li><Link href="/trade?pair=BTC%2FUSDT" className="hover:text-[#00ff88] transition-colors">Bitcoin Perpetual (BTC/USDT)</Link></li>
              <li><Link href="/trade?pair=ETH%2FUSDT" className="hover:text-[#00ff88] transition-colors">Ethereum Perpetual (ETH/USDT)</Link></li>
              <li><Link href="/trade?pair=SOL%2FUSDT" className="hover:text-[#00ff88] transition-colors">Solana High-Yield (SOL/USDT)</Link></li>
              <li><Link href="/trade?pair=XAU%2FUSD" className="hover:text-[#00ff88] transition-colors">Spot Gold / USD (XAU/USD)</Link></li>
              <li><Link href="/trade?pair=EUR%2FUSD" className="hover:text-[#00ff88] transition-colors">Euro FX Pro (EUR/USD)</Link></li>
            </ul>
          </div>

          {/* Services & Security */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Account & Compliance</h4>
            <ul className="space-y-2 text-[11px]">
              <li><Link href="/wallet" className="hover:text-[#00ff88] transition-colors">Wallet & OTC Deposit Desk</Link></li>
              <li><Link href="/kyc" className="hover:text-[#00ff88] transition-colors">KYC Biometric Verification</Link></li>
              <li><Link href="/referral" className="hover:text-[#00ff88] transition-colors">VIP Referral Rewards</Link></li>
              <li><Link href="/orders" className="hover:text-[#00ff88] transition-colors">Order Audit & DB Logs</Link></li>
              <li><Link href="/support" className="hover:text-[#00ff88] transition-colors">24/7 Priority Support Chat</Link></li>
            </ul>
          </div>

          {/* Security Badges */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Security & Guarantee</h4>
            <div className="space-y-2">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#00ff88]" />
                <span className="text-[11px] text-slate-300">Tier-1 Cold Storage Custody</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#00e5ff]" />
                <span className="text-[11px] text-slate-300">End-to-End SSL 256-bit Encryption</span>
              </div>
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-800/60 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>&copy; {new Date().getFullYear()} NexosForex Brokerage Technologies. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Terms of Service</span>
            <span>&bull;</span>
            <span>Privacy Policy</span>
            <span>&bull;</span>
            <span>Risk Disclosure</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
