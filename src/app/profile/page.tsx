"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { countries } from "@/lib/countries";
import {
  User,
  Mail,
  Phone,
  Globe,
  ShieldCheck,
  Copy,
  Camera,
  Save,
  Pencil,
  X,
  CheckCircle2,
  AlertCircle,
  Wallet,
  KeyRound,
  Lock,
  LogOut,
} from "lucide-react";

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, logout, updateUserLocally } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<"overview" | "security">("overview");
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [copied, setCopied] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  // Sync query params for edit / security tab
  useEffect(() => {
    if (searchParams.get("edit") === "1") setIsEditing(true);
    if (searchParams.get("tab") === "security") setTab("security");
  }, [searchParams]);

  // Populate form fields when user loads
  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setPhone(user.phone || "");
      setCountry(user.country || "");
      setAvatarPreview(user.avatarUrl || "");
    }
  }, [user]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400 text-xs">
        Loading profile...
      </div>
    );
  }

  const kycBadge =
    user.kycStatus === "verified"
      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
      : user.kycStatus === "pending"
      ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
      : user.kycStatus === "rejected"
      ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
      : "bg-slate-700/50 text-slate-400 border-slate-600/30";

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please select a valid image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("Image must be smaller than 2MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsSaving(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          fullName,
          phone,
          country,
          avatarUrl: avatarPreview,
        }),
      });
      const data = await res.json();

      if (res.ok && data.user) {
        updateUserLocally({
          fullName: data.user.fullName,
          phone: data.user.phone,
          country: data.user.country,
          avatarUrl: data.user.avatarUrl,
        });
        setSuccessMsg("Profile updated successfully.");
        setIsEditing(false);
      } else {
        setErrorMsg(data.error || "Failed to update profile.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const cancelEdit = () => {
    setFullName(user.fullName || "");
    setPhone(user.phone || "");
    setCountry(user.country || "");
    setAvatarPreview(user.avatarUrl || "");
    setIsEditing(false);
    setErrorMsg("");
  };

  const copyReferral = () => {
    navigator.clipboard.writeText(user.myReferralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Account Profile</h1>
            <p className="text-xs text-slate-400 mt-1">
              Manage your personal information, identity and security settings.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing && tab === "overview" && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 rounded-xl bg-[#00ff88] text-black font-bold text-xs shadow-[0_0_12px_rgba(0,255,136,0.3)] hover:bg-[#00e67a] transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Profile
              </button>
            )}
            <button
              onClick={() => logout()}
              className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 font-bold text-xs hover:bg-rose-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 max-w-xs p-1 bg-[#121c32] rounded-xl border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setTab("overview")}
            className={`py-2 rounded-lg transition-all cursor-pointer ${
              tab === "overview" ? "bg-[#00ff88] text-black" : "text-slate-400 hover:text-white"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setTab("security")}
            className={`py-2 rounded-lg transition-all cursor-pointer ${
              tab === "security" ? "bg-[#00ff88] text-black" : "text-slate-400 hover:text-white"
            }`}
          >
            Security
          </button>
        </div>

        {/* Feedback */}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {tab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Avatar & Summary */}
            <div className="lg:col-span-1 bg-[#0c1220] border border-slate-800 rounded-3xl p-6 flex flex-col items-center text-center">
              <div className="relative">
                <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-[#00ff88]/40 bg-slate-700 flex items-center justify-center">
                  {avatarPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarPreview || "/placeholder.svg"} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-slate-400" />
                  )}
                </div>
                {isEditing && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-[#00ff88] text-black flex items-center justify-center shadow-lg hover:bg-[#00e67a] transition-all cursor-pointer"
                    aria-label="Upload profile picture"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
              <h2 className="mt-4 text-lg font-bold text-white">{user.fullName || user.username}</h2>
              <p className="text-xs text-slate-400">@{user.username}</p>
              <span className={`mt-2 text-[10px] uppercase px-2 py-1 rounded border font-semibold ${kycBadge}`}>
                KYC: {user.kycStatus.replace("_", " ")}
              </span>

              <div className="w-full mt-5 pt-5 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5" /> Balance
                  </span>
                  <span className="font-mono font-bold text-emerald-400">
                    ${Number(user.usdtBalance + user.lockedMargin).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" /> Referral
                  </span>
                  <button
                    onClick={copyReferral}
                    className="font-mono font-bold text-[#00ff88] flex items-center gap-1 hover:text-[#00e67a] cursor-pointer"
                  >
                    {user.myReferralCode}
                    {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Role</span>
                  <span className="font-semibold capitalize text-slate-200">{user.role}</span>
                </div>
              </div>
            </div>

            {/* Right: Details / Edit form */}
            <div className="lg:col-span-2 bg-[#0c1220] border border-slate-800 rounded-3xl p-6">
              <form onSubmit={handleSave} className="space-y-5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full name */}
                  <div>
                    <label className="block text-slate-300 font-medium mb-1.5">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        value={fullName}
                        disabled={!isEditing}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88] disabled:opacity-70"
                      />
                    </div>
                  </div>

                  {/* Username (read-only) */}
                  <div>
                    <label className="block text-slate-300 font-medium mb-1.5">Username</label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        value={user.username}
                        disabled
                        className="w-full bg-[#0d1424] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-400 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Email (read-only) */}
                  <div>
                    <label className="block text-slate-300 font-medium mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="email"
                        value={user.email}
                        disabled
                        className="w-full bg-[#0d1424] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-400 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-slate-300 font-medium mb-1.5">Phone Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="tel"
                        value={phone}
                        disabled={!isEditing}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555 000 0000"
                        className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88] disabled:opacity-70"
                      />
                    </div>
                  </div>

                  {/* Country */}
                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 font-medium mb-1.5">Country</label>
                    <div className="relative">
                      <Globe className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 z-10" />
                      <select
                        value={country}
                        disabled={!isEditing}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full bg-[#121a2d] border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-[#00ff88] disabled:opacity-70 appearance-none"
                      >
                        <option value="">Select country</option>
                        {countries.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-extrabold text-xs shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 space-y-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00ff88]" />
              Security Settings
            </h3>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-xs font-bold text-white">Two-Factor Authentication (2FA)</p>
                  <p className="text-[11px] text-slate-400">Add an extra layer of protection to your account.</p>
                </div>
              </div>
              <span
                className={`text-[10px] uppercase px-2.5 py-1 rounded border font-semibold ${
                  user.twoFactorEnabled
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : "bg-slate-700/50 text-slate-400 border-slate-600/30"
                }`}
              >
                {user.twoFactorEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-xs font-bold text-white">Identity Verification (KYC)</p>
                  <p className="text-[11px] text-slate-400">Verify your identity to unlock withdrawals.</p>
                </div>
              </div>
              <span className={`text-[10px] uppercase px-2.5 py-1 rounded border font-semibold ${kycBadge}`}>
                {user.kycStatus.replace("_", " ")}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-xs font-bold text-white">Account Status</p>
                  <p className="text-[11px] text-slate-400">Current standing of your trading account.</p>
                </div>
              </div>
              <span className="text-[10px] uppercase px-2.5 py-1 rounded border font-semibold bg-emerald-500/20 text-emerald-400 border-emerald-500/30 capitalize">
                {user.status}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400 text-xs">
          Loading profile...
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
