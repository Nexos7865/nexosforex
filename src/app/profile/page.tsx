"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CheckCircle2, UploadCloud, MapPin, Phone, User, ShieldCheck, ArrowLeft, Edit3 } from "lucide-react";

interface ProfileForm {
  fullName: string;
  phone: string;
  country: string;
  avatarUrl: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading, refreshUserData } = useAuth();
  const [form, setForm] = useState<ProfileForm>({ fullName: "", phone: "", country: "", avatarUrl: "" });
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || "",
        phone: user.phone || "",
        country: user.country || "",
        avatarUrl: user.avatarUrl || "",
      });
    }
  }, [user]);

  const handleInputChange = (field: keyof ProfileForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result?.toString();
      if (result) {
        setForm((prev) => ({ ...prev, avatarUrl: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    setIsSaving(true);
    setStatus(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          fullName: form.fullName,
          phone: form.phone,
          country: form.country,
          avatarUrl: form.avatarUrl,
        }),
      });
      const data = await res.json();

      if (res.ok && data.user) {
        setStatus({ type: "success", text: "Profile saved successfully." });
        await refreshUserData();
      } else {
        setStatus({ type: "error", text: data.error || "Unable to save profile." });
      }
    } catch (err: any) {
      setStatus({ type: "error", text: err.message || "Unable to save profile." });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#070b14] text-slate-300 flex items-center justify-center">
        <div className="text-sm">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500">Account Profile</p>
            <h1 className="text-3xl font-extrabold text-white">Your NexosForex Profile</h1>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">
              View and update your account details, verification status, referral code, wallet balance, and profile avatar.
            </p>
          </div>
          <button
            onClick={() => router.push("/wallet")}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#00ff88]/30 bg-[#0c1220] px-4 py-2 text-xs font-semibold text-[#00ff88] hover:bg-[#0f1a2c] transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Wallet
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
          <div className="rounded-3xl border border-slate-800 bg-[#0c1220] p-6 shadow-xl">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="relative">
                <div className="h-28 w-28 rounded-full overflow-hidden border border-[#00ff88]/30 bg-slate-900">
                  {form.avatarUrl ? (
                    <img src={form.avatarUrl} alt={user.username} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-slate-800 flex items-center justify-center text-slate-400 text-3xl font-bold">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-[#00ff88] p-2 shadow-lg border border-slate-900">
                  <UploadCloud className="w-4 h-4 text-black" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              </div>
              <div>
                <p className="text-xl font-bold text-white">{user.fullName || user.username}</p>
                <p className="text-sm text-slate-400">{user.email}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full text-left text-xs text-slate-400">
                <div className="rounded-2xl bg-[#09101e] p-3 border border-slate-800">
                  <p className="text-[11px] uppercase tracking-[0.15em] mb-1">Referral Code</p>
                  <p className="font-bold text-white">{user.myReferralCode}</p>
                </div>
                <div className="rounded-2xl bg-[#09101e] p-3 border border-slate-800">
                  <p className="text-[11px] uppercase tracking-[0.15em] mb-1">Wallet Balance</p>
                  <p className="font-bold text-[#00ff88]">${Number(user.usdtBalance).toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 divide-y divide-slate-800 border-t border-slate-800 pt-6 space-y-4 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-[#00ff88]" />
                <span>KYC Status: <strong className="text-white capitalize">{user.kycStatus}</strong></span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>Country: <strong className="text-white">{user.country || "Not set"}</strong></span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>Phone: <strong className="text-white">{user.phone || "Not set"}</strong></span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-[#0c1220] p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">Profile Settings</p>
                <h2 className="text-2xl font-extrabold text-white">Edit Profile</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300">
                <Edit3 className="w-4 h-4" /> Live profile updates
              </div>
            </div>

            {status ? (
              <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${status.type === "success" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : "border-rose-500/30 bg-rose-500/10 text-rose-200"}`}>
                {status.text}
              </div>
            ) : null}

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="text-slate-400">Full Name</span>
                  <div className="rounded-2xl border border-slate-800 bg-[#09101e] px-4 py-3 flex items-center gap-3">
                    <User className="w-4 h-4 text-slate-400" />
                    <input
                      value={form.fullName}
                      onChange={(e) => handleInputChange("fullName", e.target.value)}
                      className="w-full bg-transparent outline-none text-white text-sm"
                      placeholder="Enter your full name"
                    />
                  </div>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="text-slate-400">Phone Number</span>
                  <div className="rounded-2xl border border-slate-800 bg-[#09101e] px-4 py-3 flex items-center gap-3">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <input
                      value={form.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      className="w-full bg-transparent outline-none text-white text-sm"
                      placeholder="e.g. +1 555 123 456"
                    />
                  </div>
                </label>
              </div>

              <label className="space-y-2 text-sm">
                <span className="text-slate-400">Country</span>
                <div className="rounded-2xl border border-slate-800 bg-[#09101e] px-4 py-3 flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <input
                    value={form.country}
                    onChange={(e) => handleInputChange("country", e.target.value)}
                    className="w-full bg-transparent outline-none text-white text-sm"
                    placeholder="Country of residence"
                  />
                </div>
              </label>

              <label className="space-y-2 text-sm">
                <span className="text-slate-400">Profile Picture</span>
                <div className="rounded-3xl border border-slate-800 bg-[#09101e] p-4 flex items-center gap-4">
                  <div className="h-20 w-20 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
                    {form.avatarUrl ? (
                      <img src={form.avatarUrl} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-500">No Image</div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-slate-300">Upload a new avatar image. Base64 is stored securely in your profile.</p>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="text-xs text-slate-400" />
                  </div>
                </div>
              </label>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#00ff88] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#00e67a] disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSaving ? "Saving Profile..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
