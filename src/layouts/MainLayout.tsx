import type { ReactNode } from 'react';
import { TopHeader } from '@/components/layout/TopHeader';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-neutral-dark">
      <TopHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {children}
      </main>
      <footer className="border-t border-border bg-surface/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-neutral-dark/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>GBB — Gudang Bulog Bergerak</span>
          <span>Pelaporan Kondisi Operasional &amp; Fasilitas Gudang</span>
        </div>
      </footer>
    </div>
  );
}
