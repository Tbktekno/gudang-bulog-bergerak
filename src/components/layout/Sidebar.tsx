import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  ChevronLeft,
  Inbox,
  LayoutDashboard,
  LogOut,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppState } from '@/hooks/useAppState';
import { cn } from '@/utils/cn';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { user, logout, reports } = useAppState();
  const navigate = useNavigate();

  const pendingCount = reports.filter((r) => r.status === 'pending').length;

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const navItems = [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Laporan Masuk',
      to: '/reports',
      icon: Inbox,
      count: pendingCount,
    },
    {
      label: 'Leaderboard Kontributor',
      to: '/leaderboard',
      icon: Trophy,
    },
    {
      label: 'Reward & Apresiasi',
      to: '/rewards',
      icon: Award,
    },
    {
      label: 'Evaluasi Kontribusi',
      to: '/contribution-evaluation',
      icon: BarChart3,
    },
  ];

  const handleLogout = () => {
    logout();
    onCloseMobile();
    navigate('/login', { replace: true });
  };

  const renderNavContent = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col overflow-hidden bg-surface">
        {/* Brand Header (Fixed height & left-anchored icon so zero vertical/horizontal jump) */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-[19px]">
          <NavLink
            to="/dashboard"
            onClick={onCloseMobile}
            className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-dark"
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

            <div
              className={cn(
                'min-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 ease-out',
                isCompact
                  ? 'pointer-events-none w-0 -translate-x-1 opacity-0'
                  : 'w-40 translate-x-0 opacity-100',
              )}
            >
              <span className="block truncate font-display text-sm font-bold tracking-tight text-primary-dark">
                GBB
              </span>
              <span className="block truncate text-[11px] font-medium text-neutral-dark/60">
                Gudang Bulog Bergerak
              </span>
            </div>
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu navigasi"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-neutral-dark/60 transition-colors hover:bg-background hover:text-neutral-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Menu Utama Kepala Gudang"
          className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3 py-4"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                title={isCompact ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group flex min-h-[42px] items-center rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark',
                    isActive
                      ? 'bg-primary-dark text-white'
                      : 'text-neutral-dark/75 hover:bg-background hover:text-neutral-dark',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors duration-200',
                          isActive
                            ? 'text-primary'
                            : 'text-neutral-dark/55 group-hover:text-neutral-dark',
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          'truncate whitespace-nowrap transition-all duration-200 ease-out',
                          isCompact
                            ? 'pointer-events-none w-0 -translate-x-1 opacity-0'
                            : 'w-auto translate-x-0 opacity-100',
                        )}
                      >
                        {item.label}
                      </span>
                    </div>

                    {typeof item.count === 'number' && item.count > 0 ? (
                      <span
                        className={cn(
                          'font-mono text-xs font-semibold tabular-nums transition-all duration-200 ease-out',
                          isCompact
                            ? 'pointer-events-none w-0 overflow-hidden opacity-0'
                            : 'ml-2 opacity-100',
                          isActive ? 'text-accent' : 'text-primary-dark',
                        )}
                      >
                        {item.count}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-xl bg-background/80 p-2">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-dark font-display text-xs font-bold text-accent"
            >
              {user?.avatarInitials ?? 'KG'}
            </div>

            <div
              className={cn(
                'min-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 ease-out',
                isCompact
                  ? 'pointer-events-none w-0 -translate-x-1 opacity-0'
                  : 'flex-1 translate-x-0 opacity-100',
              )}
            >
              <p className="truncate text-sm font-semibold text-neutral-dark">
                {user?.name ?? 'Kepala Gudang'}
              </p>
              <p className="truncate text-xs text-neutral-dark/60">
                {user?.role ?? 'Kepala Gudang'} · {user?.warehouse}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title={isCompact ? 'Keluar' : undefined}
            className="mt-2 flex min-h-[40px] w-full items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-neutral-dark/80 transition-colors duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span
              className={cn(
                'whitespace-nowrap transition-all duration-200 ease-out',
                isCompact
                  ? 'pointer-events-none w-0 -translate-x-1 overflow-hidden opacity-0'
                  : 'translate-x-0 opacity-100',
              )}
            >
              Keluar
            </span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.28, ease: SMOOTH_EASE }}
        className="relative z-40 hidden shrink-0 overflow-visible border-r border-border bg-surface lg:block"
      >
        <div className="sticky top-0 h-screen overflow-visible">
          {renderNavContent(false)}

          {/* Full-circle collapse/expand toggle layered above sidebar & navbar */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Luaskan sidebar' : 'Ciutkan sidebar'}
            title={collapsed ? 'Luaskan sidebar' : 'Ciutkan sidebar'}
            className="absolute -right-3.5 top-[18px] z-40 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-surface text-neutral-dark/75 shadow-sm transition-colors duration-150 hover:border-primary-dark/40 hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
          >
            <ChevronLeft
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-300 ease-out',
                collapsed && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-neutral-dark/45 backdrop-blur-sm"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: SMOOTH_EASE }}
              className="fixed inset-y-0 left-0 z-10 w-64 border-r border-border bg-surface shadow-xl"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
