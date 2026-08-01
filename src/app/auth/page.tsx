"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Lock,
  Mail,
  User,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, user } = useAuth();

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

  return (
    <div className="min-h-screen bg-[#070b14] px-4 py-4 sm:px-6 sm:py-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00ff88]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00e5ff]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between rounded-full border border-slate-800/70 bg-[#0d1424]/80 px-4 py-3 backdrop-blur-sm sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#00ff88] to-[#00b4d8] font-black text-lg text-black shadow-[0_0_20px_rgba(0,255,136,0.4)]">
            N
          </div>
          <div className="text-sm font-black tracking-tight text-white">
            NEXOS<span className="text-[#00ff88]">FOREX</span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            Log In
          </Link>
          <Link
            href="/login?mode=register"
            className="rounded-lg bg-[#00ff88] px-3 py-2 text-sm font-bold text-black transition-colors hover:bg-[#00e67a]"
          >
            Register
          </Link>
        </div>
      </div>

      <div className="mx-auto flex min-h-[calc(100vh-7rem)] max-w-md items-center justify-center px-0 py-8 sm:py-10">
        <div className="w-full bg-[#0d1424] border border-[#00ff88]/20 rounded-3xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative z-10">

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
              {isSubmitting ? "Creating Account..." : "Create Account →"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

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
