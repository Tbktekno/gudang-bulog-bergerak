import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar, type BreadcrumbItem } from '@/components/layout/Topbar';
import { useAppState } from '@/hooks/useAppState';
import { findContributorProfile } from '@/utils/contributionHelpers';

interface PageHeaderMeta {
  title: string;
  breadcrumbs: BreadcrumbItem[];
}

export function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { getReportById, backendSyncError, reports } = useAppState();

  const resolvePageMeta = (): PageHeaderMeta => {
    const path = location.pathname;

    if (path === '/dashboard') {
      return {
        title: 'Dashboard',
        breadcrumbs: [{ label: 'GBB' }, { label: 'Dashboard' }],
      };
    }

    if (path === '/reports') {
      return {
        title: 'Laporan Masuk',
        breadcrumbs: [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Laporan Masuk' },
        ],
      };
    }

    if (path.startsWith('/reports/')) {
      const reportId = decodeURIComponent(path.replace('/reports/', ''));
      const report = reportId ? getReportById(reportId) : undefined;
      if (report) {
        return {
          title: `Detail Laporan ${report.id}`,
          breadcrumbs: [
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Laporan Masuk', to: '/reports' },
            { label: report.id },
          ],
        };
      }
      return {
        title: 'Laporan Tidak Ditemukan',
        breadcrumbs: [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Laporan Masuk', to: '/reports' },
          { label: reportId || 'Tidak Ditemukan' },
        ],
      };
    }

    if (path === '/leaderboard') {
      return {
        title: 'Leaderboard Kontributor',
        breadcrumbs: [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Leaderboard Kontributor' },
        ],
      };
    }

    if (path.startsWith('/contributors/')) {
      const contributorId = decodeURIComponent(
        path.replace('/contributors/', ''),
      );
      const contributor = findContributorProfile(reports, contributorId);
      if (contributor) {
        return {
          title: `Kontributor · ${contributor.name}`,
          breadcrumbs: [
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Leaderboard', to: '/leaderboard' },
            { label: contributor.name },
          ],
        };
      }
      return {
        title: 'Kontributor Tidak Ditemukan',
        breadcrumbs: [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Leaderboard', to: '/leaderboard' },
          { label: contributorId || 'Tidak Ditemukan' },
        ],
      };
    }

    if (path === '/rewards') {
      return {
        title: 'Reward & Apresiasi',
        breadcrumbs: [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Reward & Apresiasi' },
        ],
      };
    }

    if (path === '/contribution-evaluation') {
      return {
        title: 'Evaluasi Kontribusi',
        breadcrumbs: [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Evaluasi Kontribusi' },
        ],
      };
    }

    if (path.startsWith('/settings')) {
      return {
        title: 'Pengaturan Akun',
        breadcrumbs: [
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Pengaturan Akun' },
        ],
      };
    }

    return {
      title: 'Dashboard',
      breadcrumbs: [{ label: 'GBB' }, { label: 'Dashboard' }],
    };
  };

  const { title, breadcrumbs } = resolvePageMeta();

  return (
    <div className="flex min-h-screen bg-background text-neutral-dark">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={title}
          breadcrumbs={breadcrumbs}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {backendSyncError ? (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <span>{backendSyncError}</span>
            </div>
          ) : null}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
