"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { FileText, Search, ListFilter as Filter, Download, RefreshCw, TrendingUp, TrendingDown, Calendar, DollarSign, ArrowUpRight, ArrowDownLeft, CircleCheck as CheckCircle2, Circle as XCircle, Clock } from "lucide-react";
import Link from "next/link";

interface OrderItem {
  id: string;
  symbol: string;
  marketType: string;
  side: "BUY" | "SELL";
  orderType: string;
  status: "OPEN" | "FILLED" | "CLOSED" | "CANCELLED";
  price: number;
  amount: number;
  totalUsdt: number;
  leverage: number;
  margin: number;
  exitPrice?: number | null;
  realizedPnl: number;
  feeUsdt: number;
  createdAt: string;
  closedAt?: string | null;
}

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchOrders = async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`/api/orders?userId=${user.id}&status=${selectedStatus}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error("Fetch orders error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user?.id, selectedStatus]);

  // Filter by search query
  const filteredOrders = orders.filter((o) => {
    return (
      o.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.orderType.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Calculate summary stats
  const totalPnL = filteredOrders.reduce((acc, curr) => acc + (curr.realizedPnl || 0), 0);
  const totalVolume = filteredOrders.reduce((acc, curr) => acc + (curr.totalUsdt || 0), 0);
  const totalFees = filteredOrders.reduce((acc, curr) => acc + (curr.feeUsdt || 0), 0);

  // CSV Export
  const exportCSV = () => {
    const headers = ["Order ID", "Date", "Symbol", "Side", "Type", "Status", "Price", "Amount", "Total USDT", "Leverage", "Realized PnL", "Fee"];
    const rows = filteredOrders.map(o => [
      o.id,
      new Date(o.createdAt).toLocaleString(),
      o.symbol,
      o.side,
      o.orderType,
      o.status,
      o.price,
      o.amount,
      o.totalUsdt,
      `${o.leverage}x`,
      o.realizedPnl,
      o.feeUsdt
    ]);

    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `NexosForex_Orders_${stamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88]">
                <FileText className="w-4 h-4" />
              </div>
              <h1 className="text-2xl font-extrabold text-white">Order & Trade History</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Audit log of all filled, open, and closed execution records from PostgreSQL database
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportCSV}
              disabled={filteredOrders.length === 0}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              onClick={fetchOrders}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Refresh database records"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-[#00ff88]" : ""}`} />
            </button>
          </div>
        </div>

        {/* Stats Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[#0c1220] border border-slate-800">
            <span className="text-[11px] uppercase font-bold text-slate-400 block">Total Realized P&L</span>
            <div className={`text-xl font-mono font-black mt-1 ${totalPnL >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {totalPnL >= 0 ? "+" : ""}${totalPnL.toFixed(2)} USDT
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#0c1220] border border-slate-800">
            <span className="text-[11px] uppercase font-bold text-slate-400 block">Total Cumulative Volume</span>
            <div className="text-xl font-mono font-black text-white mt-1">
              ${totalVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#0c1220] border border-slate-800">
            <span className="text-[11px] uppercase font-bold text-slate-400 block">Brokerage Execution Fees</span>
            <div className="text-xl font-mono font-black text-slate-300 mt-1">
              ${totalFees.toFixed(2)} USDT
            </div>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="bg-[#0c1220] border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {["ALL", "FILLED", "CLOSED", "OPEN", "CANCELLED"].map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedStatus === status
                    ? "bg-[#00ff88] text-black shadow-[0_0_10px_rgba(0,255,136,0.3)]"
                    : "bg-slate-800/60 text-slate-400 hover:text-white"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search symbol or order ID..."
              className="w-full bg-[#111827] border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00ff88]"
            />
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-[#0c1220] border border-slate-800 rounded-2xl p-4 shadow-xl overflow-hidden">
          {isLoading ? (
            <div className="text-center py-16">
              <RefreshCw className="w-6 h-6 animate-spin text-[#00ff88] mx-auto mb-2" />
              <p className="text-xs text-slate-400">Loading orders from database...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <FileText className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">No orders found in database.</p>
              <p className="text-xs text-slate-500">Orders placed on the terminal will automatically record here.</p>
              <Link
                href="/trade"
                className="inline-block px-4 py-2 bg-[#00ff88] text-black font-bold text-xs rounded-xl hover:bg-[#00e67a]"
              >
                Open Trade Terminal
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-sans">
                    <th className="pb-3">Order ID / Date</th>
                    <th className="pb-3">Symbol</th>
                    <th className="pb-3">Side &amp; Type</th>
                    <th className="pb-3">Exec Price</th>
                    <th className="pb-3">Exit Price</th>
                    <th className="pb-3">Quantity</th>
                    <th className="pb-3">Total Value</th>
                    <th className="pb-3">Realized P&L</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredOrders.map((ord) => {
                    const isBuy = ord.side === "BUY";
                    const isProfit = ord.realizedPnl >= 0;

                    const statusBadge = 
                      ord.status === "CLOSED" ? "bg-purple-500/20 text-purple-300 border-purple-500/30" :
                      ord.status === "FILLED" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" :
                      ord.status === "OPEN" ? "bg-blue-500/20 text-blue-300 border-blue-500/30" :
                      "bg-slate-700/40 text-slate-400 border-slate-600/30";

                    return (
                      <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5">
                          <span className="text-slate-300 font-bold block">{ord.id}</span>
                          <span className="text-[10px] text-slate-500 font-sans">
                            {new Date(ord.createdAt).toLocaleDateString()} {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                        <td className="py-3.5 font-sans font-extrabold text-white">
                          {ord.symbol}
                        </td>
                        <td className="py-3.5 font-sans">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                isBuy ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                              }`}
                            >
                              {ord.side}
                            </span>
                            <span className="text-[11px] text-slate-400">{ord.orderType}</span>
                            <span className="text-[10px] text-[#00e5ff] font-bold">({ord.leverage}x)</span>
                          </div>
                        </td>
                        <td className="py-3.5 text-slate-200">
                          ${Number(ord.price).toLocaleString()}
                        </td>
                        <td className="py-3.5 text-slate-400">
                          {ord.exitPrice ? `$${Number(ord.exitPrice).toLocaleString()}` : "—"}
                        </td>
                        <td className="py-3.5 text-slate-200">
                          {ord.amount}
                        </td>
                        <td className="py-3.5 text-slate-200 font-bold">
                          ${Number(ord.totalUsdt).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-3.5">
                          {ord.status === "CLOSED" ? (
                            <span className={`font-bold ${isProfit ? "text-emerald-400" : "text-rose-400"}`}>
                              {isProfit ? "+" : ""}${Number(ord.realizedPnl).toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-slate-500 font-sans text-[11px]">In Position</span>
                          )}
                        </td>
                        <td className="py-3.5 text-right font-sans">
                          <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${statusBadge}`}>
                            {ord.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
