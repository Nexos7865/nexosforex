"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { MessageSquare, Send, XCircle, ImagePlus, RefreshCw, Copy, Check } from "lucide-react";

interface ChatSession {
  id?: string;
  userId: string;
  username: string;
  category: string;
  lastMessage: string;
  unreadCount: number;
  timestamp: string;
}

interface ChatMessage {
  id: string;
  senderType: string;
  message: string;
  messageType?: string;
  attachments?: string;
  createdAt: string;
}

const filterOptions = ["all", "unread", "deposit", "withdrawal", "kyc", "trade", "general"] as const;
type FilterValue = (typeof filterOptions)[number];

export default function AdminChatPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filter, setFilter] = useState<FilterValue>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.replace("/");
    }
  }, [user, router]);

  const loadSessions = async () => {
    try {
      const res = await fetch("/api/admin/chat");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadConversation = async (userId: string) => {
    setActiveUserId(userId);
    try {
      const res = await fetch(`/api/admin/chat?userId=${encodeURIComponent(userId)}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        const session = sessions.find((item) => item.userId === userId) || null;
        setActiveSession(session);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    void loadSessions();
    const interval = setInterval(() => {
      void loadSessions();
      if (activeUserId) {
        void loadConversation(activeUserId);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [activeUserId]);

  const handleSend = async () => {
    if (!activeUserId || (!inputText.trim() && !selectedFile)) return;
    setIsSending(true);

    try {
      const payload: Record<string, unknown> = {
        userId: activeUserId,
        message: inputText.trim(),
        category: activeSession?.category || "general",
        action: "reply",
      };

      if (selectedFile) {
        const reader = new FileReader();
        reader.onload = async () => {
          payload.imageData = reader.result;
          payload.messageType = "image";
          await fetchSend(payload);
        };
        reader.readAsDataURL(selectedFile);
        return;
      }

      payload.messageType = /^(0x[a-fA-F0-9]{40,})$/i.test(inputText.trim()) ? "wallet_address" : "text";
      await fetchSend(payload);
    } catch (err) {
      console.error(err);
      setIsSending(false);
    }
  };

  const fetchSend = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/admin/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setInputText("");
      setSelectedFile(null);
      await loadConversation(activeUserId!);
      await loadSessions();
    }
    setIsSending(false);
  };

  const handleResolve = async () => {
    if (!activeUserId) return;
    try {
      await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: activeUserId, action: "resolve", category: activeSession?.category || "general" }),
      });
      await loadSessions();
      await loadConversation(activeUserId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
  };

  const handleCopy = async (value: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(messageId);
      setTimeout(() => setCopiedId(null), 1400);
    } catch (err) {
      console.error(err);
    }
  };

  const visibleSessions = sessions.filter((session) => {
    if (filter === "unread") {
      return session.unreadCount > 0;
    }
    if (filter === "all") {
      return true;
    }
    return session.category.toLowerCase() === filter;
  });

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Admin Live Chat</p>
            <h1 className="text-3xl font-extrabold text-white">Support Chat Management</h1>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">Manage active user conversations, reply manually, share wallet addresses and QR images, and resolve sessions in real time.</p>
          </div>
          <button
            onClick={() => {
              void loadSessions();
              if (activeUserId) {
                void loadConversation(activeUserId);
              }
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#00ff88] px-4 py-2 text-xs font-bold text-black hover:bg-[#00e67a] transition"
          >
            <RefreshCw className="w-4 h-4" /> Refresh Sessions
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
          <div className="rounded-3xl border border-slate-800 bg-[#0c1220] p-4 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Open Sessions</h2>
              <span className="text-[10px] text-slate-500">{sessions.length} active</span>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {filterOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => setFilter(option)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${filter === option ? "bg-[#00ff88] text-black" : "bg-slate-900 text-slate-400"}`}
                >
                  {option === "all" ? "All" : option === "unread" ? "Unread" : option}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {visibleSessions.map((session) => (
                <button
                  key={session.userId}
                  onClick={() => void loadConversation(session.userId)}
                  className={`w-full rounded-3xl border px-4 py-3 text-left transition ${activeUserId === session.userId ? "border-[#00ff88] bg-[#0f1f30]" : "border-slate-800 bg-[#0b1220] hover:border-slate-700 hover:bg-slate-900"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{session.username}</p>
                      <p className="text-[11px] text-slate-400 mt-1 truncate">{session.lastMessage}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500">{new Date(session.timestamp).toLocaleString()}</span>
                      {session.unreadCount > 0 ? (
                        <span className="mt-1 inline-flex items-center rounded-full bg-[#00ff88]/20 px-2 py-0.5 text-[10px] font-bold text-[#00ff88]">{session.unreadCount}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="rounded-full bg-slate-900/70 px-2 py-1">{session.category}</span>
                    <span className="text-slate-500">Priority support</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-[#0c1220] p-4 shadow-xl flex flex-col h-[720px]">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Active Conversation</p>
                <p className="text-lg font-bold text-white">{activeSession?.username || "Select a session"}</p>
              </div>
              <button
                onClick={() => void handleResolve()}
                disabled={!activeUserId}
                className="rounded-2xl bg-rose-500/20 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/30 disabled:opacity-40"
              >
                <XCircle className="w-4 h-4" /> Resolve Session
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {messages.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
                  No messages yet. Pick a session on the left to view conversation history.
                </div>
              ) : (
                messages.map((message) => {
                  const isAdmin = message.senderType === "admin";
                  const isSystem = message.senderType === "system";
                  const isWallet = message.messageType === "wallet_address";
                  const isImage = message.messageType === "image";
                  return (
                    <div key={message.id} className={`${isAdmin ? "ml-auto text-right" : "mr-auto"} max-w-[90%]`}>
                      <div className={`rounded-3xl p-4 text-sm ${isSystem ? "bg-slate-800 border border-slate-700 text-slate-300" : isAdmin ? "bg-[#12233d] border border-cyan-500/20 text-slate-100" : "bg-[#131c2d] border border-slate-800 text-slate-200"}`}>
                        <div className="mb-2 flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.18em] text-slate-500">
                          <span>{isSystem ? "System" : isAdmin ? "Admin" : "User"}</span>
                          <span>{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        {isImage && message.attachments ? (
                          <img src={message.attachments} alt="Support attachment" className="max-h-80 rounded-2xl object-contain" />
                        ) : isWallet ? (
                          <div className="space-y-2 text-left">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase tracking-[0.2em] text-cyan-300">Wallet address</span>
                              <button onClick={() => void handleCopy(message.message, message.id)} className="rounded-lg bg-slate-900/70 px-2 py-1 text-[10px] font-semibold text-slate-200">
                                {copiedId === message.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <pre className="rounded-2xl bg-slate-950/80 p-3 text-[11px] whitespace-pre-wrap break-all text-slate-200">{message.message}</pre>
                          </div>
                        ) : (
                          <p className={isAdmin ? "font-semibold" : undefined}>{message.message}</p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type admin response..."
                  className="w-full rounded-3xl border border-slate-800 bg-[#0a1221] px-4 py-3 text-sm text-white focus:outline-none focus:border-[#00ff88]"
                />
                <button
                  onClick={() => void handleSend()}
                  disabled={!activeUserId || (!inputText.trim() && !selectedFile) || isSending}
                  className="rounded-3xl bg-[#00ff88] px-5 py-3 text-sm font-bold text-black hover:bg-[#00e67a] disabled:opacity-40"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="rounded-3xl border border-slate-800 bg-[#0b1320] px-4 py-3 text-sm text-slate-300 cursor-pointer hover:border-[#00ff88]">
                  <div className="flex items-center gap-2">
                    <ImagePlus className="w-4 h-4 text-[#00ff88]" /> Attach QR / Image
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={handleSelectFile} />
                </label>
                <div className="rounded-3xl border border-slate-800 bg-[#0b1320] px-4 py-3 text-sm text-slate-300 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#00ff88]" />
                  <span>Wallet addresses are auto-formatted for quick copy</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
