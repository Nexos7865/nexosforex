"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  MessageSquare,
  X,
  Send,
  Headphones,
  Bot,
  User,
  Zap,
  Sparkles,
  ShieldCheck,
  ChevronUp
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "support" | "system";
  senderName: string;
  message: string;
  category?: string;
  createdAt: string;
}

export default function LiveChatWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat messages when user is logged in
  useEffect(() => {
    if (!user?.id) return;

    async function loadMessages() {
      try {
        const res = await fetch(`/api/support/messages?userId=${user?.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.messages) {
            setMessages(data.messages);
          }
        }
      } catch (err) {
        console.error("Support chat load error:", err);
      }
    }

    loadMessages();
  }, [user?.id, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSendMessage = async (customText?: string, category: string = "general") => {
    const text = customText || inputValue.trim();
    if (!text || !user?.id) return;

    const tempMsg: ChatMessage = {
      id: "temp_" + Date.now(),
      sender: "user",
      senderName: user.username,
      message: text,
      category,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempMsg]);
    if (!customText) setInputValue("");
    setIsSending(true);

    try {
      const res = await fetch("/api/support/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          message: text,
          category,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.supportReply) {
          setMessages((prev) => [...prev.filter((m) => m.id !== tempMsg.id), data.userMessage, data.supportReply]);
        }
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {/* Floating Chat Trigger Button */}
      <div className="fixed bottom-6 right-6 z-40">
        {!isOpen ? (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#00ff88] via-[#00e5ff] to-[#10b981] text-black font-extrabold text-sm shadow-[0_0_25px_rgba(0,255,136,0.5)] hover:scale-105 transition-all cursor-pointer"
          >
            <Headphones className="w-5 h-5 animate-bounce" />
            <span>24/7 VIP Support</span>
            <span className="w-2.5 h-2.5 rounded-full bg-black pulse-dot" />
          </button>
        ) : null}
      </div>

      {/* Live Chat Window Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[400px] h-[540px] bg-[#0c1322] border border-[#00ff88]/30 rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="p-3.5 bg-[#101b30] border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#00ff88]/20 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88]">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-bold text-white">Nexos VIP Desk</h4>
                  <span className="w-2 h-2 rounded-full bg-[#00ff88]" />
                </div>
                <p className="text-[10px] text-slate-400">Institutional Live Broker Support</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Chips */}
          <div className="px-3 py-2 bg-[#090d18] border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto select-none">
            <button
              onClick={() => handleSendMessage("I want to make a USDT OTC deposit. Please guide me.", "deposit")}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold hover:bg-emerald-500/30 transition-colors"
            >
              💰 Deposit USDT
            </button>
            <button
              onClick={() => handleSendMessage("Please check my KYC verification status.", "kyc")}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-semibold hover:bg-blue-500/30 transition-colors"
            >
              🆔 KYC Status
            </button>
            <button
              onClick={() => handleSendMessage("How does 100x leverage margin work?", "trade")}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[11px] font-semibold hover:bg-purple-500/30 transition-colors"
            >
              📈 Trade Leverage
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* Initial Welcome */}
            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-xs text-slate-300">
              <div className="flex items-center gap-1.5 font-bold text-[#00ff88] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Nexos VIP Concierge
              </div>
              Welcome to 24/7 Priority Live Support. You can ask for OTC Deposit addresses, withdrawal reviews, or trade margin guidance.
            </div>

            {messages.map((m) => {
              const isMe = m.sender === "user";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                      isMe
                        ? "bg-[#00ff88] text-black font-medium rounded-br-xs"
                        : "bg-[#18233c] text-slate-100 border border-slate-700/60 rounded-bl-xs leading-relaxed"
                    }`}
                  >
                    <p>{m.message}</p>
                  </div>
                  <span className="text-[9px] text-slate-500 mt-1 px-1">
                    {new Date(m.createdAt || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-center gap-1 text-slate-400 text-xs py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse delay-100" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse delay-200" />
                <span className="text-[11px] ml-1">VIP Desk is typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-[#101b30] border-t border-slate-800">
            {user ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type your message or deposit inquiry..."
                  className="flex-1 bg-[#090d18] border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isSending}
                  className="p-2 rounded-xl bg-[#00ff88] text-black font-bold hover:bg-[#00e67a] disabled:opacity-40 transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="text-center py-1">
                <p className="text-xs text-slate-400">Please log in to chat with a live VIP broker agent.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
