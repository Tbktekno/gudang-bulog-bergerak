import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { Bell, CheckCheck, ChevronRight, Menu } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PRIORITY_META } from '@/data/mockReports';
import { useAppState } from '@/hooks/useAppState';
import { cn } from '@/utils/cn';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface TopbarProps {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  onOpenMobileMenu: () => void;
}

export function Topbar({ title, breadcrumbs, onOpenMobileMenu }: TopbarProps) {
  const {
    user,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppState();
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const currentDateLabel = format(new Date(), 'EEEE, d MMM yyyy', {
    locale: idLocale,
  });

  useEffect(() => {
    if (!notifOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left Zone: Mobile Trigger + Breadcrumb + Page Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu navigasi"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-neutral-dark hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1 text-xs text-neutral-dark/55"
            >
              {breadcrumbs.map((crumb, index) => (
                <Fragment key={`${crumb.label}-${index}`}>
                  {index > 0 ? (
                    <ChevronRight
                      className="h-3 w-3 shrink-0 text-neutral-dark/35"
                      aria-hidden="true"
                    />
                  ) : null}
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className="truncate whitespace-nowrap hover:text-primary-dark hover:underline"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="truncate whitespace-nowrap font-medium text-neutral-dark/75">
                      {crumb.label}
                    </span>
                  )}
                </Fragment>
              ))}
            </nav>

            <h1 className="truncate font-display text-base font-bold tracking-tight text-neutral-dark sm:text-lg">
              {title}
            </h1>
          </div>
        </div>

        {/* Right Zone: Date + Notifications + User Avatar */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
          <span className="hidden whitespace-nowrap text-xs font-medium text-neutral-dark/60 md:block">
            {currentDateLabel}
          </span>

          {/* Notification Popover */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-expanded={notifOpen}
              aria-label={`Notifikasi (${unreadNotificationCount} belum dibaca)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-neutral-dark transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadNotificationCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 font-mono text-[10px] font-semibold tabular-nums text-white">
                  {unreadNotificationCount}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div
                role="region"
                aria-label="Daftar Notifikasi"
                className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-border bg-surface shadow-lg sm:w-96"
              >
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <div>
                    <p className="font-display text-sm font-semibold text-neutral-dark">
                      Notifikasi Gudang
                    </p>
                    <p className="text-[11px] text-neutral-dark/60">
                      {unreadNotificationCount} pembaruan belum dibaca
                    </p>
                  </div>
                  {unreadNotificationCount > 0 ? (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-primary-dark hover:bg-primary/15"
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tandai dibaca</span>
                    </button>
                  ) : null}
                </div>

                <div className="max-h-80 divide-y divide-border overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-neutral-dark/60">
                      Belum ada notifikasi baru.
                    </p>
                  ) : (
                    notifications.map((notif) => (
                      <button
                        key={notif.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(notif.id);
                          setNotifOpen(false);
                          if (notif.reportId) {
                            navigate(`/reports/${notif.reportId}`);
                          }
                        }}
                        className={cn(
                          'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-background',
                          !notif.read && 'bg-primary/5',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                            notif.priority
                              ? PRIORITY_META[notif.priority].dotClass
                              : 'bg-primary-dark',
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-neutral-dark">
                              {notif.title}
                            </p>
                            {!notif.read ? (
                              <span className="shrink-0 text-[10px] font-semibold text-primary-dark">
                                Baru
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-neutral-dark/70">
                            {notif.description}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Account Avatar */}
          <div className="flex items-center gap-2.5 border-l border-border pl-2.5 sm:pl-4">
            <Link
              to="/settings/accounts"
              aria-label="Buka pengaturan akun"
              title="Pengaturan akun"
              className="flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
            >
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-dark font-display text-xs font-bold text-accent"
              >
                {user?.avatarInitials ?? 'KG'}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-neutral-dark">
                  {user?.name ?? 'H. Ardiansyah'}
                </p>
                <p className="text-[11px] leading-tight text-neutral-dark/60">
                  {user?.role ?? 'Kepala Gudang'}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
