import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import AppShell from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "NexosForex | Institutional Crypto & Forex Trading Terminal",
  description: "Next-generation trading platform with live charts, multi-asset derivatives, real-time market data, instant VIP OTC deposits, and KYC verification.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#080c14] text-slate-100 min-h-screen flex flex-col antialiased selection:bg-[#00ff88] selection:text-black">
        <AuthProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#070b14]" />}> 
            <AppShell>{children}</AppShell>
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
