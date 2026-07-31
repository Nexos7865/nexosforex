import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/layout/Navbar";
import PriceTickerBar from "@/components/layout/PriceTickerBar";
import Footer from "@/components/layout/Footer";
import LiveChatWidget from "@/components/support/LiveChatWidget";

export const metadata: Metadata = {
  title: "NexosForex | Institutional Crypto & Forex Trading Terminal",
  description: "Next-generation trading platform with live charts, multi-asset derivatives, real-time market data, instant VIP OTC deposits, and KYC verification.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#080c14] text-slate-100 min-h-screen flex flex-col antialiased selection:bg-[#00ff88] selection:text-black">
        <AuthProvider>
          <PriceTickerBar />
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <LiveChatWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
