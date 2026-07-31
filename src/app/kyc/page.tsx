"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { countries } from "@/lib/countries";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Upload,
  User,
  Globe,
  FileCheck,
  AlertCircle,
  Sparkles,
  Lock
} from "lucide-react";

export default function KycPage() {
  const { user, refreshUserData } = useAuth();
  const [kycData, setKycData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [country, setCountry] = useState("United States");
  const [idType, setIdType] = useState("passport");
  const [idNumber, setIdNumber] = useState("");
  const [residentialAddress, setResidentialAddress] = useState("");
  const [docFrontUrl, setDocFrontUrl] = useState("");
  const [selfieUrl, setSelfieUrl] = useState("");
  const [selfieMode, setSelfieMode] = useState<"upload" | "camera">("upload");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selfieUploadInputRef = useRef<HTMLInputElement>(null);
  const selfieCameraInputRef = useRef<HTMLInputElement>(null);

  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchKycStatus = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/kyc?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setKycData(data);
      }
    } catch (err) {
      console.error("KYC load error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKycStatus();
  }, [user?.id]);

  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>, target: "front" | "selfie") => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (target === "front") {
        setDocFrontUrl(result);
      } else {
        setSelfieUrl(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    if (!docFrontUrl || !selfieUrl) {
      setFeedbackMsg({ type: "error", text: "Please upload both your ID front side and a fresh selfie before submitting." });
      return;
    }

    setIsSubmitting(true);
    setFeedbackMsg(null);

    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          fullName,
          dateOfBirth,
          country,
          idType,
          idNumber,
          residentialAddress,
          documentFrontUrl: docFrontUrl,
          selfieUrl,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setFeedbackMsg({ type: "success", text: data.message });
        await refreshUserData();
        await fetchKycStatus();
      } else {
        setFeedbackMsg({ type: "error", text: data.error || "Submission failed." });
      }
    } catch (err: any) {
      setFeedbackMsg({ type: "error", text: err.message || "Failed to submit KYC form." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const status = user?.kycStatus || kycData?.kycStatus || "not_submitted";

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h1 className="text-2xl font-extrabold text-white">KYC Identity Verification</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Verify your identity for institutional limits, OTC trading desk access, and regulatory compliance
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-3 py-1 rounded-xl font-bold flex items-center gap-1.5 border ${
                status === "verified"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : status === "pending"
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : status === "rejected"
                  ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                  : "bg-slate-800 text-slate-400 border-slate-700"
              }`}
            >
              {status === "verified" && <CheckCircle2 className="w-3.5 h-3.5" />}
              {status === "pending" && <Clock className="w-3.5 h-3.5 animate-spin" />}
              {status === "rejected" && <XCircle className="w-3.5 h-3.5" />}
              Status: {status.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Status Highlights Card */}
        {status === "verified" ? (
          <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0 mt-1" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Account Verified &amp; Unrestricted</h3>
              <p className="text-xs text-emerald-300">
                Your identity documents have been approved by the compliance desk. You have full institutional access, high leverage multipliers, and unlimited OTC withdrawal capacity.
              </p>
            </div>
          </div>
        ) : status === "pending" ? (
          <div className="p-6 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-4">
            <Clock className="w-8 h-8 text-amber-400 shrink-0 mt-1 animate-pulse" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Verification in Progress</h3>
              <p className="text-xs text-amber-300">
                Your KYC submission is currently under review by our compliance team. Reviews typically conclude within 10 to 30 minutes. You will receive an alert once approved.
              </p>
            </div>
          </div>
        ) : null}

        {/* Form Container */}
        <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#00ff88]" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {status === "verified" ? "Submitted Credentials" : "Submit Identity Information"}
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">Step 1 of 1</span>
          </div>

          {feedbackMsg && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                feedbackMsg.type === "success"
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
              }`}
            >
              {feedbackMsg.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{feedbackMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Legal Full Name *</label>
                <input
                  type="text"
                  required
                  disabled={status === "verified"}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Date of Birth *</label>
                <input
                  type="date"
                  required
                  disabled={status === "verified"}
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Country of Residence *</label>
                <select
                  disabled={status === "verified"}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#00ff88] disabled:opacity-60"
                >
                  {countries.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Document Type *</label>
                <select
                  disabled={status === "verified"}
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#00ff88] disabled:opacity-60"
                >
                  <option value="passport">Passport (International)</option>
                  <option value="national_id">National Identity Card (CNIC / Smart ID)</option>
                  <option value="driving_license">Driving License</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Document / ID Number *</label>
              <input
                type="text"
                required
                disabled={status === "verified"}
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder="e.g. P984210459 or 42101-1234567-1"
                className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-[#00ff88] disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Full Residential Address *</label>
              <textarea
                rows={2}
                required
                disabled={status === "verified"}
                value={residentialAddress}
                onChange={(e) => setResidentialAddress(e.target.value)}
                placeholder="Street address, Apartment / Suite, City, Postal code"
                className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88] disabled:opacity-60"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[#090d18] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300 font-bold block">ID Front Side Only</span>
                  <span className="text-[10px] uppercase tracking-wide text-slate-500">Required</span>
                </div>
                <div className="h-32 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 relative group">
                  {docFrontUrl ? (
                    <img src={docFrontUrl} alt="ID front preview" className="w-full h-full object-cover opacity-90" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-center text-slate-500 text-[11px] px-4">
                      Upload the front side of your government-issued ID.
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileSelection(e, "front")}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-[11px] font-semibold text-slate-200 hover:border-[#00ff88] hover:text-white"
                >
                  Upload ID Front Photo
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#090d18] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300 font-bold block">Fresh Selfie</span>
                  <span className="text-[10px] uppercase tracking-wide text-slate-500">Required</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Please upload your own current live selfie. A recent, clear photo is required and a saved image is not acceptable.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelfieMode("upload")}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold ${selfieMode === "upload" ? "bg-[#00ff88] text-black" : "bg-slate-900 text-slate-300"}`}
                  >
                    Upload from device
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelfieMode("camera")}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold ${selfieMode === "camera" ? "bg-[#00ff88] text-black" : "bg-slate-900 text-slate-300"}`}
                  >
                    Take live photo
                  </button>
                </div>
                <div className="h-32 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 relative group">
                  {selfieUrl ? (
                    <img src={selfieUrl} alt="Selfie preview" className="w-full h-full object-cover opacity-90" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-center text-slate-500 text-[11px] px-4">
                      {selfieMode === "camera"
                        ? "Use your webcam to capture a fresh selfie."
                        : "Upload a current selfie taken now from your device."}
                    </div>
                  )}
                </div>
                <input
                  ref={selfieUploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileSelection(e, "selfie")}
                  className="hidden"
                />
                <input
                  ref={selfieCameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleFileSelection(e, "selfie")}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => (selfieMode === "camera" ? selfieCameraInputRef.current?.click() : selfieUploadInputRef.current?.click())}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-[11px] font-semibold text-slate-200 hover:border-[#00ff88] hover:text-white"
                >
                  {selfieMode === "camera" ? "Open Camera / Webcam" : "Upload Current Selfie"}
                </button>
              </div>
            </div>

            {status !== "verified" && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#10b981] hover:from-[#00e67a] hover:to-[#059669] text-black font-extrabold text-xs shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
              >
                {isSubmitting ? "Submitting for Admin Verification..." : "Submit Documents for Verification"}
              </button>
            )}
          </form>

        </div>

      </div>
    </div>
  );
}
