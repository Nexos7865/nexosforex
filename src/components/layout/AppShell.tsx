'use client';

import { usePathname } from 'next/navigation';
import { lazy, Suspense, type ReactNode } from 'react';
import Navbar from '@/components/layout/Navbar';
import PriceTickerBar from '@/components/layout/PriceTickerBar';
import Footer from '@/components/layout/Footer';

const LiveChatWidget = lazy(() => import('@/components/support/LiveChatWidget'));

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === '/auth' || pathname === '/login';

  return (
    <>
      {!isAuthPage && <PriceTickerBar />}
      {!isAuthPage && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isAuthPage && <Footer />}
      <Suspense fallback={null}>
        <LiveChatWidget />
      </Suspense>
    </>
  );
}
