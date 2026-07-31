"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  TrendingUp,
  Wallet,
  FileText,
  ShieldCheck,
  Users,
  Headphones,
  Sliders,
  LogOut,
  User,
  Bell,
  ChevronDown,
  Sparkles,
  ArrowUpRight,
  Menu,
  X,
  ExternalLink
} from "lucide-react";
import DepositModal from "@/components/modals/DepositModal";

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, quickDemoLogin } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Dashboard", icon: TrendingUp },
    { href: "/trade", label: "Trade", icon: TrendingUp },
    { href: "/orders", label: "Orders", icon: FileText },
    { href: "/wallet", label: "Wallet", icon: Wallet },
    { href: "/kyc", label: "KYC Verify", icon: ShieldCheck },
    { href: "/referral", label: "Referral", icon: Users },
    { href: "/support", label: "24/7 Support", icon: Headphones },
  ];

  if (user?.role === "admin") {
    navLinks.push({ href: "/admin", label: "Admin Panel", icon: Sliders });
  }

  const kycBadgeColor = 
    user?.kycStatus === "verified" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" :
    user?.kycStatus === "pending" ? "bg-amber-500/20 text-amber-400 border-amber-500/30" :
    user?.kycStatus === "rejected" ? "bg-rose-500/20 text-rose-400 border-rose-500/30" :
    "bg-slate-700/50 text-slate-400 border-slate-600/30";

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#0a0f1d]/90 backdrop-blur-md border-b border-[#1a253c]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Left: Brand Logo & Links */}
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00ff88] to-[#00b4d8] flex items-center justify-center font-black text-black text-xl shadow-[0_0_15px_rgba(0,255,136,0.4)] group-hover:scale-105 transition-transform">
                  N
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-lg tracking-tight text-white flex items-center">
                    NEXOS<span className="text-[#00ff88] ml-0.5">FOREX</span>
                  </span>
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 -mt-1 font-semibold">
                    Global Trading Desk
                  </span>
                </div>
              </Link>

              {/* Desktop Nav Links */}
              <nav className="hidden xl:flex items-center space-x-1">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        isActive
                          ? "bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/30 font-semibold"
                          : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                      }`}
                    >
                      <link.icon className={`w-4 h-4 ${isActive ? "text-[#00ff88]" : "text-slate-400"}`} />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Right: Balance + Actions + Profile */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <>
                  {/* Balance Widget */}
                  <div className="flex items-center gap-3 bg-[#121a2d] border border-slate-800 rounded-xl px-3.5 py-1.5">
                    <div className="flex flex-col text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Total Balance</span>
                      <span className="text-sm font-mono font-bold text-emerald-400">
                        ${Number(user.usdtBalance + user.lockedMargin).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        <span className="text-[10px] text-slate-400 ml-1">USDT</span>
                      </span>
                    </div>
                    <button
                      onClick={() => setShowDepositModal(true)}
                      className="bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-bold text-xs px-3 py-1.5 rounded-lg shadow-[0_0_10px_rgba(0,255,136,0.3)] transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      Deposit
                    </button>
                  </div>

                  {/* Notification Bell */}
                  <div className="relative">
                    <button
                      onClick={() => setNotificationsOpen(!notificationsOpen)}
                      className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors relative"
                    >
                      <Bell className="w-5 h-5" />
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#00ff88] pulse-dot"></span>
                    </button>

                    {notificationsOpen && (
                      <div className="absolute right-0 mt-2 w-72 bg-[#101728] border border-slate-700/60 rounded-xl shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                          <span className="text-xs font-bold text-white uppercase tracking-wider">System Alerts</span>
                          <span className="text-[10px] text-[#00ff88] bg-[#00ff88]/10 px-2 py-0.5 rounded-full font-medium">Live Feed</span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/40">
                            <p className="font-semibold text-slate-200">🚀 Welcome to NexosForex</p>
                            <p className="text-slate-400 text-[11px] mt-0.5">Your institutional trading account is active. Explore live pairs & leverage up to 100x.</p>
                          </div>
                          <div className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/40">
                            <p className="font-semibold text-slate-200">💎 VIP OTC Deposit Support</p>
                            <p className="text-slate-400 text-[11px] mt-0.5">Deposit desk online. Connect via Live Chat for fast instant wallet assignment.</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* User Profile Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setShowProfileMenu(!showProfileMenu)}
                      className="flex items-center gap-2 bg-[#121a2d] hover:bg-slate-800 border border-slate-800 rounded-xl px-2.5 py-1.5 transition-all text-left cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden border border-[#00ff88]/40 bg-slate-700 flex items-center justify-center">
                        {user.avatarUrl ? (
                          <img src={user.avatarUrl} alt={user.username} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-4 h-4 text-slate-300" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-200 max-w-[90px] truncate">{user.username}</span>
                          <span className={`text-[9px] uppercase px-1.5 py-0.2 rounded border font-semibold ${kycBadgeColor}`}>
                            {user.kycStatus === "verified" ? "KYC ✓" : user.kycStatus}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 capitalize">{user.role}</span>
                      </div>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
                    </button>

                    {showProfileMenu && (
                      <div
                        className="absolute right-0 mt-2 w-64 bg-[#101728] border border-slate-700/80 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2"
                        onMouseLeave={() => setShowProfileMenu(false)}
                      >
                        <div className="px-4 py-2 border-b border-slate-800">
                          <p className="text-xs font-bold text-white">{user.fullName || user.username}</p>
                          <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                          <p className="text-[10px] text-[#00ff88] mt-1 font-mono">Ref Code: {user.myReferralCode}</p>
                        </div>

                        <div className="py-1">
                          <Link
                            href="/wallet"
                            onClick={() => setShowProfileMenu(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                          >
                            <Wallet className="w-4 h-4 text-slate-400" />
                            My Wallet & Balances
                          </Link>
                          <Link
                            href="/kyc"
                            onClick={() => setShowProfileMenu(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                          >
                            <ShieldCheck className="w-4 h-4 text-slate-400" />
                            KYC Identity Verification
                          </Link>
                          <Link
                            href="/referral"
                            onClick={() => setShowProfileMenu(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                          >
                            <Users className="w-4 h-4 text-slate-400" />
                            Affiliate Program ($25+ Bonus)
                          </Link>
                          {user.role === "admin" && (
                            <Link
                              href="/admin"
                              onClick={() => setShowProfileMenu(false)}
                              className="flex items-center gap-2 px-4 py-2 text-xs text-[#00ff88] bg-[#00ff88]/10 hover:bg-[#00ff88]/20 font-semibold"
                            >
                              <Sliders className="w-4 h-4 text-[#00ff88]" />
                              Admin Control Suite
                            </Link>
                          )}
                        </div>

                        <div className="border-t border-slate-800 pt-1 mt-1">
                          <button
                            onClick={() => {
                              setShowProfileMenu(false);
                              logout();
                            }}
                            className="w-full flex items-center gap-2 px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <LogOut className="w-4 h-4 text-rose-400" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex items-center gap-2 mr-2">
                    <button
                      onClick={() => quickDemoLogin("user")}
                      className="px-2.5 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                      title="1-Click Demo Trader with $25k balance"
                    >
                      ⚡ Demo Trader
                    </button>
                    <button
                      onClick={() => quickDemoLogin("admin")}
                      className="px-2.5 py-1 text-[11px] bg-[#00ff88]/10 hover:bg-[#00ff88]/20 text-[#00ff88] rounded-lg border border-[#00ff88]/30 transition-colors cursor-pointer"
                      title="1-Click Admin Access"
                    >
                      👑 Master Admin
                    </button>
                  </div>
                  <Link
                    href="/auth"
                    className="px-4 py-1.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/auth?mode=register"
                    className="px-4 py-1.5 rounded-lg text-sm font-bold bg-[#00ff88] text-black hover:bg-[#00e67a] shadow-[0_0_12px_rgba(0,255,136,0.3)] transition-all"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <div className="flex md:hidden items-center gap-2">
              {user && (
                <button
                  onClick={() => setShowDepositModal(true)}
                  className="bg-[#00ff88] text-black font-bold text-xs px-2.5 py-1 rounded-lg"
                >
                  Deposit
                </button>
              )}
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="p-2 rounded-lg text-slate-400 hover:text-white bg-slate-800/60"
              >
                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {showMobileMenu && (
          <div className="md:hidden bg-[#0c1220] border-b border-slate-800 px-4 pt-2 pb-6 space-y-3">
            {user ? (
              <div className="p-3 bg-slate-800/60 rounded-xl mb-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">{user.username}</p>
                  <p className="text-[11px] font-mono text-emerald-400">
                    Balance: ${(user.usdtBalance + user.lockedMargin).toFixed(2)} USDT
                  </p>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setShowMobileMenu(false);
                  }}
                  className="text-xs text-rose-400 font-semibold px-2 py-1 bg-rose-500/10 rounded-lg"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  onClick={() => {
                    quickDemoLogin("user");
                    setShowMobileMenu(false);
                  }}
                  className="p-2 text-xs font-semibold bg-slate-800 text-white rounded-lg text-center"
                >
                  ⚡ Demo Trader
                </button>
                <button
                  onClick={() => {
                    quickDemoLogin("admin");
                    setShowMobileMenu(false);
                  }}
                  className="p-2 text-xs font-semibold bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/40 rounded-lg text-center"
                >
                  👑 Master Admin
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setShowMobileMenu(false)}
                  className={`flex items-center gap-2 p-2.5 rounded-lg text-xs font-medium ${
                    pathname === link.href
                      ? "bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/30"
                      : "text-slate-300 bg-slate-800/40"
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              ))}
            </div>

            {!user && (
              <div className="flex gap-2 pt-2">
                <Link
                  href="/auth"
                  onClick={() => setShowMobileMenu(false)}
                  className="flex-1 py-2 text-center text-xs font-semibold bg-slate-800 text-white rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth?mode=register"
                  onClick={() => setShowMobileMenu(false)}
                  className="flex-1 py-2 text-center text-xs font-bold bg-[#00ff88] text-black rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Deposit Modal */}
      {showDepositModal && (
        <DepositModal isOpen={showDepositModal} onClose={() => setShowDepositModal(false)} />
      )}
    </>
  );
}
