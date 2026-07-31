"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Lock,
  Mail,
  User,
  KeyRound,
  ShieldCheck,
  Zap,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, quickDemoLogin, user } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto fill referral code from URL or query param
  useEffect(() => {
    const modeParam = searchParams.get("mode");
    if (modeParam === "register") {
      setMode("register");
    }
    const refParam = searchParams.get("ref");
    if (refParam) {
      setInvitationCode(refParam);
      setMode("register");
    }
  }, [searchParams]);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [user, router]);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmitting(true);

    const res = await login({ identifier, password });
    setIsSubmitting(false);

    if (res.success) {
      router.push("/");
    } else {
      setErrorMsg(res.error || "Login failed. Check your username/email and password.");
    }
  };

  // Handle Register
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!invitationCode.trim()) {
      setErrorMsg("Invitation Code is required to create a NexosForex account. Use official code: NEXOS2026");
      return;
    }

    setIsSubmitting(true);
    const res = await register({
      username,
      email,
      password,
      invitationCode,
      fullName,
    });
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg("Account created successfully with Invitation Bonus! Redirecting...");
      setTimeout(() => router.push("/"), 1000);
    } else {
      setErrorMsg(res.error || "Registration failed. Please check your details.");
    }
  };

  // Handle 1-Click Google Login simulation
  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setErrorMsg("");
    const googleEmail = "google_trader@gmail.com";
    const res = await login({
      identifier: googleEmail,
      isGoogle: true,
      email: googleEmail,
      name: "Google Verified Trader",
    });
    setIsSubmitting(false);

    if (res.success) {
      router.push("/");
    } else {
      setErrorMsg("Google Sign-In failed.");
    }
  };

  return (
    <div className="min-h-[90vh] bg-[#070b14] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      
      {/* Background Neon Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00ff88]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00e5ff]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-[#0d1424] border border-[#00ff88]/20 rounded-3xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative z-10">
        
        {/* Brand Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00ff88] to-[#00b4d8] items-center justify-center font-black text-black text-2xl shadow-[0_0_20px_rgba(0,255,136,0.4)] mb-1">
            N
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            NEXOS<span className="text-[#00ff88]">FOREX</span>
          </h2>
          <p className="text-xs text-slate-400">
            {mode === "login"
              ? "Access your institutional trading dashboard & portfolio"
              : "Register with an official VIP invitation code"}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-[#121c32] rounded-xl mb-6 border border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg("");
            }}
            className={`py-2 rounded-lg transition-all cursor-pointer ${
              mode === "login"
                ? "bg-[#00ff88] text-black shadow-[0_0_10px_rgba(0,255,136,0.3)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setErrorMsg("");
            }}
            className={`py-2 rounded-lg transition-all cursor-pointer ${
              mode === "register"
                ? "bg-[#00ff88] text-black shadow-[0_0_10px_rgba(0,255,136,0.3)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Register Account
          </button>
        </div>

        {/* 1-Click Google / Gmail Sign In */}
        <button
          onClick={handleGoogleLogin}
          disabled={isSubmitting}
          type="button"
          className="w-full py-2.5 px-4 rounded-xl bg-[#141e34] hover:bg-[#1a2846] border border-slate-700 text-slate-200 font-semibold text-xs transition-all flex items-center justify-center gap-2.5 mb-5 shadow-sm cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7 0-1.2.2-2 .4-2.7L1.6 6.4C.6 8.4 0 10.6 0 13c0 2.4.6 4.6 1.6 6.6l3.7-4.9z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.3-6.7-5.3L1.6 16C3.5 19.8 7.4 23 12 23z"
            />
          </svg>
          <span>Continue with Google / Gmail</span>
        </button>

        <div className="relative flex items-center justify-center mb-5">
          <div className="border-t border-slate-800 w-full" />
          <span className="bg-[#0d1424] px-3 text-[11px] text-slate-500 uppercase tracking-wider font-semibold absolute">
            Or with credentials
          </span>
        </div>

        {/* Error / Success Feedback */}
        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Forms */}
        {mode === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Username or Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@nexosforex.com or username"
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-extrabold text-xs shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isSubmitting ? "Authenticating..." : "Sign In to Terminal"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Username</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alex_trader"
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trader@nexosforex.com"
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[#00ff88] font-bold">VIP Invitation Code *</label>
                <span className="text-[10px] text-slate-400 font-mono">Use: NEXOS2026</span>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff88]" />
                <input
                  type="text"
                  required
                  value={invitationCode}
                  onChange={(e) => setInvitationCode(e.target.value.toUpperCase())}
                  placeholder="NEXOS2026"
                  className="w-full bg-[#121a2d] border border-[#00ff88]/50 rounded-xl pl-9 pr-3 py-2 font-mono font-bold text-[#00ff88] placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-extrabold text-xs shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isSubmitting ? "Creating Account..." : "Create Account ($50 Bonus)"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* 1-Click Fast Sandbox Demo Switchers */}
        <div className="mt-6 pt-5 border-t border-slate-800 space-y-2 text-center">
          <p className="text-[11px] uppercase font-bold tracking-wider text-slate-400">
            Quick Sandbox Testing Pass
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => quickDemoLogin("user")}
              type="button"
              className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
            >
              ⚡ Demo Trader
            </button>
            <button
              onClick={() => quickDemoLogin("admin")}
              type="button"
              className="py-2 px-3 rounded-xl bg-[#00ff88]/15 hover:bg-[#00ff88]/25 text-[#00ff88] text-xs font-bold border border-[#00ff88]/40 transition-colors cursor-pointer"
            >
              👑 Master Admin
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400 text-xs">Loading Nexos Auth...</div>}>
      <AuthContent />
    </Suspense>
  );
}
