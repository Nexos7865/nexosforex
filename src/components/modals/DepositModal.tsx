"use client";

import React from "react";
import { X, Headphones, AlertTriangle, ShieldCheck, Zap, ArrowRight, MessageSquareCode } from "lucide-react";
import Link from "next/link";

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DepositModal({ isOpen, onClose }: DepositModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-[#0f172a] border border-[#00ff88]/30 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,255,136,0.15)] overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-[#00ff88]/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Deposit Desk Notice</h3>
            <p className="text-xs text-slate-400">Automated Direct Gateway Maintenance</p>
          </div>
        </div>

        {/* Notice Body */}
        <div className="space-y-3.5 my-4 text-sm text-slate-300">
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 leading-relaxed text-xs">
            <span className="font-semibold text-amber-300 block mb-1">⚠️ Online Gateway Upgrade in Progress:</span>
            Direct automated card/merchant deposits are currently under scheduled compliance maintenance.
            <strong className="text-white block mt-1">
              For instant deposits, zero-fee crypto transfers (USDT TRC20/ERC20/BEP20), and wire transfers, please connect directly with our 24/7 VIP Live Support Desk.
            </strong>
          </div>

          {/* Features / Guarantees */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="p-2.5 rounded-lg bg-[#121c33] border border-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00ff88]" />
              <span className="text-[11px] font-medium text-slate-300">100% Escrow Protected</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#121c33] border border-slate-800 flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#00e5ff]" />
              <span className="text-[11px] font-medium text-slate-300">Instant VIP Crediting</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          <Link
            href="/support?topic=deposit"
            onClick={onClose}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-bold text-sm shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-2 text-center"
          >
            <Headphones className="w-4 h-4" />
            Connect to 24/7 VIP Live Chat
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            onClick={onClose}
            className="w-full sm:w-auto py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

        <p className="text-[10px] text-center text-slate-500 mt-3">
          NexosForex Financial Compliance &bull; 24/7 Multi-Currency OTC Desk
        </p>
      </div>
    </div>
  );
}
