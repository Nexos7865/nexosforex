"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Sliders,
  ShieldCheck,
  KeyRound,
  Users,
  ArrowDownLeft,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Plus,
  Trash2,
  DollarSign,
  AlertCircle,
  Eye,
  MessageSquare
} from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"kyc" | "invitations" | "users" | "withdrawals">("kyc");
  const [isLoading, setIsLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);

  const [kycList, setKycList] = useState<any[]>([]);
  const [invitationsList, setInvitationsList] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [withdrawalsList, setWithdrawalsList] = useState<any[]>([]);

  const [newCodeName, setNewCodeName] = useState("");
  const [newCodeDesc, setNewCodeDesc] = useState("");
  const [newCodeBonus, setNewCodeBonus] = useState("50.00");
  const [newCodeMaxUses, setNewCodeMaxUses] = useState(100);

  const [selectedUserForBalance, setSelectedUserForBalance] = useState<string | null>(null);
  const [balanceAdjustmentAmount, setBalanceAdjustmentAmount] = useState("");

  const loadAllAdminData = async () => {
    setIsLoading(true);
    try {
      const [kycRes, invRes, usrRes, wthRes] = await Promise.all([
        fetch("/api/admin/kyc"),
        fetch("/api/admin/invitations"),
        fetch("/api/admin/users"),
        fetch("/api/admin/withdrawals"),
      ]);

      if (kycRes.ok) {
        const d = await kycRes.json();
        setKycList(d.submissions || []);
      }
      if (invRes.ok) {
        const d = await invRes.json();
        setInvitationsList(d.invitationCodes || []);
      }
      if (usrRes.ok) {
        const d = await usrRes.json();
        setUsersList(d.users || []);
      }
      if (wthRes.ok) {
        const d = await wthRes.json();
        setWithdrawalsList(d.withdrawals || []);
      }
    } catch (err) {
      console.error("Admin data load error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadChatUnreadCount = async () => {
    try {
      const res = await fetch("/api/admin/chat");
      if (res.ok) {
        const data = await res.json();
        const total = (data.sessions || []).reduce((sum: number, session: any) => sum + Number(session.unreadCount || 0), 0);
        setChatUnreadCount(total);
      }
    } catch (err) {
      console.error("Chat badge load error:", err);
    }
  };

  useEffect(() => {
    void loadAllAdminData();
    void loadChatUnreadCount();
    const interval = setInterval(() => {
      void loadChatUnreadCount();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // 1. Handle KYC Approve / Reject
  const handleKycAction = async (submissionId: string, status: "verified" | "rejected") => {
    try {
      const res = await fetch("/api/admin/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId,
          status,
          adminNotes: status === "verified" ? "Verified & Approved by Master Admin" : "Identity document unreadable or mismatched",
          adminId: user?.id || "admin",
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage({ type: "success", text: data.message });
        await loadAllAdminData();
      } else {
        setActionMessage({ type: "error", text: data.error || "KYC review failed" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message });
    }
  };

  // 2. Handle Create Invitation Code
  const handleCreateInvitationCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCodeName.trim()) return;

    try {
      const res = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newCodeName,
          description: newCodeDesc,
          bonusUsdt: newCodeBonus,
          maxUses: newCodeMaxUses,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage({ type: "success", text: data.message });
        setNewCodeName("");
        setNewCodeDesc("");
        await loadAllAdminData();
      } else {
        setActionMessage({ type: "error", text: data.error || "Failed to create code" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message });
    }
  };

  // Toggle invitation status
  const handleToggleCodeStatus = async (id: string) => {
    try {
      const res = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_status", id }),
      });
      if (res.ok) {
        await loadAllAdminData();
      }
    } catch (err) {}
  };

  // 3. Handle Balance Adjustment
  const handleAdjustBalanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForBalance || !balanceAdjustmentAmount) return;

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "adjust_balance",
          userId: selectedUserForBalance,
          amount: Number(balanceAdjustmentAmount),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage({ type: "success", text: data.message });
        setSelectedUserForBalance(null);
        setBalanceAdjustmentAmount("");
        await loadAllAdminData();
      } else {
        setActionMessage({ type: "error", text: data.error || "Failed to adjust balance" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message });
    }
  };

  // 4. Handle Withdrawal Review
  const handleWithdrawalAction = async (requestId: string, status: "COMPLETED" | "REJECTED") => {
    try {
      const res = await fetch("/api/admin/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          status,
          adminNotes: status === "COMPLETED" ? "Payout executed on blockchain" : "Invalid destination or security hold",
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage({ type: "success", text: data.message });
        await loadAllAdminData();
      } else {
        setActionMessage({ type: "error", text: data.error || "Failed to update withdrawal" });
      }
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#00ff88]/20 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88]">
                <Sliders className="w-4 h-4" />
              </div>
              <h1 className="text-2xl font-extrabold text-white">Master Brokerage Control Suite</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Administer KYC approvals, invitation codes, user balances, and withdrawal authorizations
            </p>
          </div>

          <button
            onClick={loadAllAdminData}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-[#00ff88]" : ""}`} />
            Refresh Control Data
          </button>
        </div>

        {/* Action feedback toast */}
        {actionMessage && (
          <div
            className={`p-3.5 rounded-xl border flex items-center justify-between text-xs animate-in fade-in ${
              actionMessage.type === "success"
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                : "bg-rose-500/15 border-rose-500/40 text-rose-300"
            }`}
          >
            <div className="flex items-center gap-2 font-medium">
              {actionMessage.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{actionMessage.text}</span>
            </div>
            <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white">
              &times;
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 bg-[#0c1220] p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab("kyc")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "kyc"
                ? "bg-[#00ff88] text-black shadow-[0_0_12px_rgba(0,255,136,0.3)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            KYC Identity Submissions ({kycList.filter(k => k.status === "pending").length} Pending)
          </button>

          <button
            onClick={() => setActiveTab("invitations")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "invitations"
                ? "bg-[#00ff88] text-black shadow-[0_0_12px_rgba(0,255,136,0.3)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <KeyRound className="w-4 h-4" />
            Invitation Codes ({invitationsList.length})
          </button>

          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "users"
                ? "bg-[#00ff88] text-black shadow-[0_0_12px_rgba(0,255,136,0.3)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" />
            Registered Users ({usersList.length})
          </button>

          <button
            onClick={() => setActiveTab("withdrawals")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "withdrawals"
                ? "bg-[#00ff88] text-black shadow-[0_0_12px_rgba(0,255,136,0.3)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            Withdrawal Authorizations ({withdrawalsList.filter(w => w.status === "PENDING").length} Pending)
          </button>
        </div>

        {/* TAB 1: KYC APPROVALS */}
        {activeTab === "kyc" && (
          <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">KYC Compliance Review Desk</h3>
                <p className="text-xs text-slate-400 mt-0.5">Review identity documents and approve/reject with 1-click</p>
              </div>
            </div>

            {kycList.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                No KYC submissions found in the database.
              </div>
            ) : (
              <div className="space-y-4">
                {kycList.map((k) => {
                  const isPending = k.status === "pending";
                  return (
                    <div
                      key={k.id}
                      className="p-5 rounded-2xl bg-[#090d18] border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{k.fullName}</h4>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold border uppercase ${
                              k.status === "verified" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" :
                              k.status === "pending" ? "bg-amber-500/20 text-amber-400 border-amber-500/30" :
                              "bg-rose-500/20 text-rose-400 border-rose-500/30"
                            }`}
                          >
                            {k.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-400">
                          <div>
                            <span className="text-slate-500 block text-[10px]">Email:</span>
                            <span className="text-slate-200">{k.userEmail}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Country:</span>
                            <span className="text-slate-200">{k.country}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">ID Type &amp; No:</span>
                            <span className="text-slate-200 font-mono">{k.idType} ({k.idNumber})</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Address:</span>
                            <span className="text-slate-200 truncate block max-w-xs">{k.residentialAddress}</span>
                          </div>
                        </div>
                      </div>

                      {/* Documents Preview & Action Buttons */}
                      <div className="flex items-center gap-3">
                        {k.documentFrontUrl && (
                          <a
                            href={k.documentFrontUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> ID Doc
                          </a>
                        )}

                        {isPending ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleKycAction(k.id, "verified")}
                              className="px-4 py-1.5 rounded-xl bg-[#00ff88] hover:bg-[#00e67a] text-black font-extrabold text-xs shadow-md transition-all cursor-pointer"
                            >
                              Approve KYC ✅
                            </button>
                            <button
                              onClick={() => handleKycAction(k.id, "rejected")}
                              className="px-4 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
                            >
                              Reject ❌
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 font-mono">Reviewed</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INVITATION CODES MANAGER */}
        {activeTab === "invitations" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Create Code Form (4 cols) */}
            <div className="lg:col-span-5 bg-[#0c1220] border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Plus className="w-4 h-4 text-[#00ff88]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Generate VIP Code</h3>
              </div>

              <form onSubmit={handleCreateInvitationCode} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Invitation Code *</label>
                  <input
                    type="text"
                    required
                    value={newCodeName}
                    onChange={(e) => setNewCodeName(e.target.value.toUpperCase())}
                    placeholder="e.g. NEXOS_ELITE2026"
                    className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono font-bold placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Code Description</label>
                  <input
                    type="text"
                    value={newCodeDesc}
                    onChange={(e) => setNewCodeDesc(e.target.value)}
                    placeholder="e.g. VIP Partner 100 USDT Welcome Bonus"
                    className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Bonus Credit (USDT)</label>
                    <input
                      type="number"
                      required
                      value={newCodeBonus}
                      onChange={(e) => setNewCodeBonus(e.target.value)}
                      className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-[#00ff88]"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Max Usages</label>
                    <input
                      type="number"
                      required
                      value={newCodeMaxUses}
                      onChange={(e) => setNewCodeMaxUses(Number(e.target.value))}
                      className="w-full bg-[#121a2d] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-[#00ff88]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#00ff88] hover:bg-[#00e67a] text-black font-extrabold text-xs shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all cursor-pointer mt-2"
                >
                  Create &amp; Publish Invitation Code
                </button>
              </form>
            </div>

            {/* Existing Codes List (7 cols) */}
            <div className="lg:col-span-7 bg-[#0c1220] border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Active Invitation Codes</h3>
                <span className="text-xs text-slate-400">{invitationsList.length} Codes Available</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                      <th className="pb-2">Code</th>
                      <th className="pb-2">Bonus</th>
                      <th className="pb-2">Used / Max</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2 text-right">Toggle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {invitationsList.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-800/40">
                        <td className="py-3 font-bold text-white text-sm">{inv.code}</td>
                        <td className="py-3 text-[#00ff88] font-bold">${Number(inv.bonusUsdt).toFixed(2)}</td>
                        <td className="py-3 text-slate-300">{inv.usedCount} / {inv.maxUses}</td>
                        <td className="py-3 font-sans">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                              inv.isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                            }`}
                          >
                            {inv.isActive ? "ACTIVE" : "DISABLED"}
                          </span>
                        </td>
                        <td className="py-3 text-right font-sans">
                          <button
                            onClick={() => handleToggleCodeStatus(inv.id)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            {inv.isActive ? "Disable" : "Enable"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: USER ACCOUNTS & BALANCE ADJUSTMENTS */}
        {activeTab === "users" && (
          <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Registered Trader Accounts</h3>
                <p className="text-xs text-slate-400 mt-0.5">Audit balances and perform admin credit/debit adjustments</p>
              </div>
            </div>

            {/* Balance Modal Form if opened */}
            {selectedUserForBalance && (
              <div className="p-4 rounded-2xl bg-slate-900 border border-[#00ff88]/40 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white">
                    Adjust USDT Balance for User ID: <span className="text-[#00ff88] font-mono">{selectedUserForBalance}</span>
                  </h4>
                  <button onClick={() => setSelectedUserForBalance(null)} className="text-slate-400 hover:text-white">&times;</button>
                </div>
                <form onSubmit={handleAdjustBalanceSubmit} className="flex items-center gap-3">
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="Enter positive to add or negative to deduct (e.g. 5000 or -500)"
                    value={balanceAdjustmentAmount}
                    onChange={(e) => setBalanceAdjustmentAmount(e.target.value)}
                    className="flex-1 bg-[#121a2d] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#00ff88]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#00ff88] text-black font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Apply Adjustment
                  </button>
                </form>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                    <th className="pb-3">User</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">USDT Balance</th>
                    <th className="pb-3">Locked Margin</th>
                    <th className="pb-3">KYC Status</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 font-sans font-bold text-white">
                        {u.username}
                        <span className="text-[10px] text-slate-500 block font-mono">Ref: {u.myReferralCode}</span>
                      </td>
                      <td className="py-3.5 text-slate-300 font-sans">{u.email}</td>
                      <td className="py-3.5 text-emerald-400 font-bold">${Number(u.usdtBalance).toFixed(2)}</td>
                      <td className="py-3.5 text-amber-400">${Number(u.lockedMargin).toFixed(2)}</td>
                      <td className="py-3.5 font-sans">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                            u.kycStatus === "verified" ? "bg-emerald-500/20 text-emerald-400" :
                            u.kycStatus === "pending" ? "bg-amber-500/20 text-amber-400" :
                            "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {u.kycStatus}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-300 uppercase">{u.role}</td>
                      <td className="py-3.5 text-right font-sans">
                        <button
                          onClick={() => setSelectedUserForBalance(u.id)}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          Adjust Balance 💵
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: WITHDRAWAL AUTHORIZATIONS */}
        {activeTab === "withdrawals" && (
          <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Withdrawal Audit Queue</h3>
                <p className="text-xs text-slate-400 mt-0.5">Approve and authorize pending cryptocurrency withdrawals</p>
              </div>
            </div>

            {withdrawalsList.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                No withdrawal requests found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                      <th className="pb-3">Tx ID / Date</th>
                      <th className="pb-3">User ID</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Network &amp; Address</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {withdrawalsList.map((tx) => {
                      const isPending = tx.status === "PENDING";
                      return (
                        <tr key={tx.id} className="hover:bg-slate-800/40">
                          <td className="py-3.5">
                            <span className="text-slate-300 font-bold block">{tx.id}</span>
                            <span className="text-[10px] text-slate-500 font-sans">{new Date(tx.createdAt).toLocaleString()}</span>
                          </td>
                          <td className="py-3.5 text-slate-300">{tx.userId}</td>
                          <td className="py-3.5 text-rose-400 font-bold">${Math.abs(Number(tx.amount)).toFixed(2)} USDT</td>
                          <td className="py-3.5 text-slate-300 font-sans">
                            {tx.network} &bull; <span className="font-mono text-slate-400">{tx.address}</span>
                          </td>
                          <td className="py-3.5 font-sans">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                                tx.status === "COMPLETED" ? "bg-emerald-500/20 text-emerald-400" :
                                tx.status === "PENDING" ? "bg-amber-500/20 text-amber-400" :
                                "bg-rose-500/20 text-rose-400"
                              }`}
                            >
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right font-sans">
                            {isPending ? (
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleWithdrawalAction(tx.id, "COMPLETED")}
                                  className="px-3 py-1 bg-[#00ff88] text-black font-bold text-xs rounded-lg hover:bg-[#00e67a] cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleWithdrawalAction(tx.id, "REJECTED")}
                                  className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold text-xs rounded-lg hover:bg-rose-500/40 cursor-pointer"
                                >
                                  Reject &amp; Refund
                                </button>
                              </div>
                            ) : (
                              <span className="text-slate-500 text-xs font-mono">Processed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
