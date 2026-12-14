import { isAfter, isSameDay, subDays } from 'date-fns';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ReportFilters,
  type ReportFilterState,
} from '@/components/reports/ReportFilters';
import { ReportTable } from '@/components/reports/ReportTable';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { PRIORITY_META } from '@/data/mockReports';
import { useAppState } from '@/hooks/useAppState';
import type { PriorityLevel, Report } from '@/types/report';
import { cn } from '@/utils/cn';
import { BASE_POINTS_BY_PRIORITY } from '@/utils/reportPoints';

const ITEMS_PER_PAGE = 6;

type StatusTabKey =
  'pending' | 'all' | 'approved_flow' | 'completed' | 'rejected';

const DEFAULT_IMPACT_BY_PRIORITY: Record<
  PriorityLevel,
  'small' | 'medium' | 'large'
> = {
  low: 'small',
  medium: 'medium',
  high: 'large',
  emergency: 'large',
};

export function ReportsPage() {
  const { reports, verifyReport } = useAppState();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialPriority = searchParams.get('priority') ?? '';

  const [statusTab, setStatusTab] = useState<StatusTabKey>(
    initialPriority ? 'all' : 'pending',
  );
  const [filters, setFilters] = useState<ReportFilterState>({
    search: '',
    category: '',
    priority: initialPriority,
    status: '',
    dateRange: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [quickToast, setQuickToast] = useState<{
    reportId: string;
    title: string;
    points: number;
    bonusPoints: number;
  } | null>(null);

  const tabCounts = useMemo(() => {
    return {
      pending: reports.filter((r) => r.status === 'pending').length,
      all: reports.length,
      approved_flow: reports.filter(
        (r) => r.status === 'approved' || r.status === 'in_progress',
      ).length,
      completed: reports.filter((r) => r.status === 'completed').length,
      rejected: reports.filter((r) => r.status === 'rejected').length,
    };
  }, [reports]);

  const filteredReports = useMemo(() => {
    const searchLower = filters.search.trim().toLowerCase();
    const now = new Date();

    return reports
      .filter((report) => {
        const activePriority =
          report.verifiedPriority ?? report.submittedPriority;

        if (statusTab === 'pending' && report.status !== 'pending') {
          return false;
        }
        if (
          statusTab === 'approved_flow' &&
          report.status !== 'approved' &&
          report.status !== 'in_progress'
        ) {
          return false;
        }
        if (statusTab === 'completed' && report.status !== 'completed') {
          return false;
        }
        if (statusTab === 'rejected' && report.status !== 'rejected') {
          return false;
        }

        if (filters.category && report.category !== filters.category) {
          return false;
        }
        if (filters.priority && activePriority !== filters.priority) {
          return false;
        }
        if (filters.dateRange) {
          const reportDate = new Date(report.createdAt);
          if (filters.dateRange === 'today' && !isSameDay(reportDate, now)) {
            return false;
          }
          if (
            filters.dateRange === '7d' &&
            !isAfter(reportDate, subDays(now, 7))
          ) {
            return false;
          }
          if (
            filters.dateRange === '30d' &&
            !isAfter(reportDate, subDays(now, 30))
          ) {
            return false;
          }
        }
        if (searchLower) {
          const matched =
            report.id.toLowerCase().includes(searchLower) ||
            report.title.toLowerCase().includes(searchLower) ||
            report.reporterName.toLowerCase().includes(searchLower) ||
            report.location.toLowerCase().includes(searchLower) ||
            report.category.toLowerCase().includes(searchLower);
          if (!matched) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const priorityA =
          PRIORITY_META[a.verifiedPriority ?? a.submittedPriority].weight;
        const priorityB =
          PRIORITY_META[b.verifiedPriority ?? b.submittedPriority].weight;
        if (priorityB !== priorityA) {
          return priorityB - priorityA;
        }
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }, [reports, statusTab, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReports.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedReports = useMemo(() => {
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredReports.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredReports, safePage]);

  const handleFiltersChange = (next: ReportFilterState) => {
    setFilters(next);
    setCurrentPage(1);
    if (!next.priority && searchParams.get('priority')) {
      setSearchParams({});
    }
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: '',
      priority: '',
      status: '',
      dateRange: '',
    });
    setCurrentPage(1);
    if (searchParams.get('priority')) {
      setSearchParams({});
    }
  };

  const handleQuickApprove = (report: Report) => {
    const priority = report.verifiedPriority ?? report.submittedPriority;
    const basePoints = BASE_POINTS_BY_PRIORITY[priority];
    const updated = verifyReport(report.id, {
      decision: 'approve',
      verifiedPriority: priority,
      impact: DEFAULT_IMPACT_BY_PRIORITY[priority],
      basePoints,
      bonusPoints: 0,
      verificationNote: '',
      followUpAction: 'action_required',
    });

    if (updated) {
      setQuickToast({
        reportId: updated.id,
        title: updated.title,
        points: updated.points ?? 0,
        bonusPoints: updated.fieldBonusPoints ?? 0,
      });
    }
  };

  const statusTabs: Array<{
    key: StatusTabKey;
    label: string;
    count: number;
  }> = [
    {
      key: 'pending',
      label: 'Menunggu Persetujuan',
      count: tabCounts.pending,
    },
    { key: 'all', label: 'Semua', count: tabCounts.all },
    {
      key: 'approved_flow',
      label: 'Disetujui & Proses',
      count: tabCounts.approved_flow,
    },
    { key: 'completed', label: 'Selesai', count: tabCounts.completed },
    { key: 'rejected', label: 'Ditolak', count: tabCounts.rejected },
  ];

  const startItem =
    filteredReports.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(safePage * ITEMS_PER_PAGE, filteredReports.length);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-neutral-dark">
            Persetujuan Laporan Masuk
          </h2>
          <p className="mt-1 text-sm text-neutral-dark/70">
            Setujui laporan dengan satu klik langsung dari daftar atau buka{' '}
            <span className="font-medium text-neutral-dark">Detail</span> untuk
            menyesuaikan prioritas, poin, atau menolak laporan.
          </p>
        </div>

        {tabCounts.pending > 0 ? (
          <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{tabCounts.pending} laporan menunggu persetujuan</span>
          </div>
        ) : null}
      </div>

      {/* Inline Feedback after 1-click Approval */}
      {quickToast ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-950 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">
                Laporan {quickToast.reportId} disetujui (+{quickToast.points}{' '}
                poin
                {quickToast.bonusPoints > 0
                  ? `, termasuk bonus dari Kagud +${quickToast.bonusPoints}`
                  : ''}
                )
              </p>
              <p className="text-xs text-emerald-800">{quickToast.title}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to={`/reports/${quickToast.reportId}`}
              className="inline-flex min-h-[34px] items-center rounded-lg border border-emerald-300 bg-white px-3 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100/60"
            >
              Ubah / Detail
            </Link>
            <button
              type="button"
              onClick={() => setQuickToast(null)}
              className="rounded-lg px-2 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
            >
              Tutup
            </button>
          </div>
        </div>
      ) : null}

      <Card>
        {/* Status Tabs */}
        <div className="border-b border-border px-5 pt-4 sm:px-6">
          <div
            role="tablist"
            aria-label="Filter status laporan"
            className="flex flex-wrap items-center gap-1.5 pb-3"
          >
            {statusTabs.map((tab) => {
              const isSelected = statusTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setStatusTab(tab.key);
                    setCurrentPage(1);
                  }}
                  className={cn(
                    'inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark',
                    isSelected
                      ? 'bg-primary-dark text-white'
                      : 'bg-background text-neutral-dark/75 hover:bg-background/80 hover:text-neutral-dark',
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      'rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums',
                      isSelected
                        ? 'bg-white/15 text-accent'
                        : 'bg-surface text-neutral-dark/70',
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <CardContent className="space-y-5 pt-5">
          <ReportFilters
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleResetFilters}
            showCategoryFilter={false}
            showStatusFilter={false}
          />

          <ReportTable
            reports={paginatedReports}
            onQuickApprove={handleQuickApprove}
            emptyMessage={
              statusTab === 'pending'
                ? 'Semua laporan masuk sudah diverifikasi. Anda dapat meninjau arsip pada tab Semua.'
                : undefined
            }
            onResetFilters={
              statusTab === 'pending'
                ? () => {
                    setStatusTab('all');
                    handleResetFilters();
                  }
                : handleResetFilters
            }
          />

          {/* Pagination */}
          {filteredReports.length > 0 ? (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
              <p className="font-mono text-xs tabular-nums text-neutral-dark/65">
                Menampilkan {startItem}–{endItem} dari {filteredReports.length}{' '}
                laporan
              </p>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  leftIcon={
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                >
                  Sebelumnya
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        aria-current={page === safePage ? 'page' : undefined}
                        className={
                          page === safePage
                            ? 'flex h-9 w-9 items-center justify-center rounded-lg bg-primary-dark font-mono text-xs font-semibold tabular-nums text-white'
                            : 'flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface font-mono text-xs font-medium tabular-nums text-neutral-dark hover:bg-background'
                        }
                      >
                        {page}
                      </button>
                    ),
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  rightIcon={
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
