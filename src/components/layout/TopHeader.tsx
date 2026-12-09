import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { LayoutDashboard, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppState } from '@/hooks/useAppState';

export function TopHeader() {
  const { isAuthenticated } = useAppState();
  const todayLabel = format(new Date(), 'EEEE, d MMMM yyyy', {
    locale: idLocale,
  });

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex min-h-[44px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-dark"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3 10L12 4L21 10V20H3V10Z"
                stroke="#9CCC65"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect
                x="9.5"
                y="13"
                width="5"
                height="7"
                rx="0.75"
                fill="#F5E663"
              />
            </svg>
          </span>
          <span className="font-display text-base font-bold tracking-tight text-primary-dark sm:text-lg">
            GBB — Gudang Bulog Bergerak
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <p className="hidden whitespace-nowrap text-xs font-medium text-neutral-dark/60 md:block">
            {todayLabel}
          </p>

          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-primary-dark transition-colors hover:border-primary-dark/30 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
          >
            {isAuthenticated ? (
              <>
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dashboard</span>
              </>
            ) : (
              <>
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Portal Kagud</span>
              </>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
