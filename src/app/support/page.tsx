"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Headphones,
  Send,
  Zap,
  Sparkles,
  Copy,
  Check,
  ShieldCheck
} from "lucide-react";
import DepositModal from "@/components/modals/DepositModal";

interface SupportMessage {
  id: string;
  senderType: string;
  senderName: string;
  message: string;
  messageType?: string;
  attachments?: string;
  category?: string;
  createdAt: string;
}

const supportCategories = [
  {
    id: "deposit",
    label: "💰 OTC Deposit & Funding",
    desc: "USDT TRC20/ERC20 Escrow details",
    welcome: "Welcome to Deposit Support! Share your preferred network and amount and a support agent will guide you through the next step.",
  },
  {
    id: "withdrawal",
    label: "💸 Withdrawal Inquiries",
    desc: "Audit and transaction speed",
    welcome: "Welcome to Withdrawal Support! Share your withdrawal request or transaction hash and we will help verify the status.",
  },
  {
    id: "kyc",
    label: "🆔 KYC Identity Verification",
    desc: "Document review status",
    welcome: "Welcome to KYC Support! Our compliance desk can help confirm the current verification status and next steps.",
  },
  {
    id: "trade",
    label: "📈 Leverage & Margin Trading",
    desc: "Liquidation and position assistance",
    welcome: "Welcome to Margin Support! We can help with leverage settings, liquidation guidance, and trade execution questions.",
  },
  {
    id: "general",
    label: "🛡️ Account Security & 2FA",
    desc: "Password reset and settings",
    welcome: "Welcome to Security Support! We can help with access issues, 2FA recovery, or account safety questions.",
  },
];

function SupportContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("deposit");
  const [isSending, setIsSending] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [hasUnreadReply, setHasUnreadReply] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const topic = searchParams.get("topic");
    if (topic) {
      setSelectedCategory(topic);
    }
  }, [searchParams]);

  const loadMessages = async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`/api/support/messages?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        setHasUnreadReply((data.unreadCount || 0) > 0);
      }
    } catch (err) {
      console.error("Support message load error:", err);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    void loadMessages();
    const interval = window.setInterval(() => {
      void loadMessages();
    }, 4000);
    return () => window.clearInterval(interval);
  }, [user?.id]);

  useEffect(() => {
    setMessages([]);
    setInputText("");
    setIsSending(false);
    if (!user?.id) return;
    const initializeChat = async () => {
      try {
        const res = await fetch("/api/support/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id, category: selectedCategory, action: "initialize" }),
        });
        if (res.ok) {
          await loadMessages();
        }
      } catch (err) {
        console.error("Support auto-reply error:", err);
      }
    };
    void initializeChat();
  }, [selectedCategory, user?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleCopy = async (value: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(messageId);
      setTimeout(() => setCopiedId(null), 1400);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user?.id) return;

    const text = inputText.trim();
    const messageType = /^(0x[a-fA-F0-9]{40,})$/i.test(text) ? "wallet_address" : "text";
    setInputText("");
    setIsSending(true);

    try {
      const res = await fetch("/api/support/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          message: text,
          category: selectedCategory,
          messageType,
        }),
      });

      if (res.ok) {
        await loadMessages();
      }
    } catch (err) {
      console.error("Support message error:", err);
    } finally {
      setIsSending(false);
    }
  };

  const activeCategory = supportCategories.find((cat) => cat.id === selectedCategory) || supportCategories[0];

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88]">
                <Headphones className="w-4 h-4" />
              </div>
              <h1 className="text-2xl font-extrabold text-white">24/7 VIP Trading &amp; Deposit Support Desk</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Direct line to institutional broker specialists for OTC crypto deposits, KYC assistance, and trade margin
            </p>
          </div>

          <button
            onClick={() => setShowDepositModal(true)}
            className="px-4 py-2 rounded-xl bg-[#00ff88] text-black font-extrabold text-xs shadow-[0_0_12px_rgba(0,255,136,0.3)] hover:bg-[#00e67a] transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            Deposit Notice Details
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Choose Query Category</h3>
              <div className="space-y-1.5">
                {supportCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                      selectedCategory === cat.id
                        ? "bg-[#00ff88]/15 border-[#00ff88]/40 text-white"
                        : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-200 block">{cat.label}</span>
                    <span className="text-[10px] text-slate-400">{cat.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#0c1220] border border-slate-800 rounded-3xl p-5 space-y-2.5">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Broker Service Level</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Average Response Time:</span>
                  <span className="text-[#00ff88] font-mono font-bold">&lt; 2 Minutes</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Support Coverage:</span>
                  <span className="text-white font-semibold">24/7/365 Non-Stop</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Assigned Desk:</span>
                  <span className="text-[#00e5ff] font-semibold">VIP Level 1 Broker</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-[#0c1220] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[600px]">
            <div className="p-4 bg-[#101b30] border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#00ff88]/20 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88]">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">Nexos VIP Broker Live Session</h3>
                    {hasUnreadReply ? <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-semibold">New reply</span> : null}
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88] pulse-dot" />
                  </div>
                  <p className="text-[11px] text-slate-400">Encrypted Institutional Support Desk</p>
                </div>
              </div>

              <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-mono">
                Category: {selectedCategory.toUpperCase()}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.length === 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-700/40 text-xs text-slate-300 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-[#00ff88]">
                    <Sparkles className="w-4 h-4" />
                    Nexos Institutional Concierge
                  </div>
                  <p>{activeCategory.welcome}</p>
                </div>
              )}

              {messages.map((m) => {
                const isUser = m.senderType === "user";
                const isAdmin = m.senderType === "admin";
                const isWallet = m.messageType === "wallet_address";
                const isImage = m.messageType === "image";
                return (
                  <div key={m.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${isUser ? "bg-[#00ff88] text-black font-medium rounded-br-xs shadow-md" : "bg-[#141f36] text-slate-100 border border-slate-700/60 rounded-bl-xs shadow-md"}`}>
                      {isAdmin ? (
                        <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
                          <ShieldCheck className="w-3 h-3" /> Support Agent
                        </div>
                      ) : null}
                      {isImage && m.attachments ? (
                        <img src={m.attachments} alt="Support attachment" className="max-h-80 rounded-2xl object-contain" />
                      ) : isWallet ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-cyan-400">Wallet address</span>
                            <button onClick={() => void handleCopy(m.message, m.id)} className="rounded-lg bg-slate-900/70 px-2 py-1 text-[10px] font-semibold text-slate-200">
                              {copiedId === m.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          <pre className="rounded-xl bg-slate-950/90 p-2 text-[11px] whitespace-pre-wrap break-all">{m.message}</pre>
                        </div>
                      ) : (
                        <p>{m.message}</p>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 px-1 font-mono">
                      {new Date(m.createdAt || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-1.5 text-slate-400 text-xs py-1">
                  <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-bounce delay-100" />
                  <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-bounce delay-200" />
                  <span className="text-[11px] ml-1">Live Broker is typing...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 bg-[#101b30] border-t border-slate-800">
              {user ? (
                <form onSubmit={handleSend} className="flex items-center gap-2.5">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Type your inquiry about ${selectedCategory}...`}
                    className="flex-1 bg-[#090d18] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isSending}
                    className="px-5 py-2.5 rounded-xl bg-[#00ff88] hover:bg-[#00e67a] text-black font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                  >
                    <span>Send</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <div className="text-center py-2">
                  <p className="text-xs text-slate-400">Please sign in to chat live with an institutional broker agent.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showDepositModal && (
        <DepositModal isOpen={showDepositModal} onClose={() => setShowDepositModal(false)} />
      )}
    </div>
  );
}

export default function SupportPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400 text-xs">Loading Live Support...</div>}>
      <SupportContent />
    </Suspense>
  );
}
