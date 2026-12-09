import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ReportFilters,
  type ReportFilterState,
} from '@/components/reports/ReportFilters';
import { ReportTable } from '@/components/reports/ReportTable';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { ACTIVE_WAREHOUSE_NAME, PRIORITY_META } from '@/data/mockReports';
import { useAppState } from '@/hooks/useAppState';
import type { PriorityLevel, Report } from '@/types/report';
import { cn } from '@/utils/cn';

const INITIAL_FILTERS: ReportFilterState = {
  search: '',
  category: '',
  priority: '',
  status: '',
  dateRange: '',
};

const QUICK_POINTS: Record<PriorityLevel, number> = {
  low: 10,
  medium: 15,
  high: 20,
  emergency: 30,
};

const QUICK_IMPACT: Record<PriorityLevel, 'small' | 'medium' | 'large'> = {
  low: 'small',
  medium: 'medium',
  high: 'large',
  emergency: 'large',
};

export function DashboardPage() {
  const { user, reports, verifyReport } = useAppState();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<ReportFilterState>(INITIAL_FILTERS);
  const [approvedNotice, setApprovedNotice] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = reports.length;
    const pending = reports.filter((r) => r.status === 'pending').length;
    const activeFollowUp = reports.filter(
      (r) => r.status === 'approved' || r.status === 'in_progress',
    ).length;
    const completed = reports.filter((r) => r.status === 'completed').length;
    const urgentPending = reports.filter((r) => {
      const p = r.verifiedPriority ?? r.submittedPriority;
      return r.status === 'pending' && (p === 'emergency' || p === 'high');
    }).length;

    return { total, pending, activeFollowUp, completed, urgentPending };
  }, [reports]);

  const priorityCounts = useMemo(() => {
    const counts: Record<PriorityLevel, number> = {
      low: 0,
      medium: 0,
      high: 0,
      emergency: 0,
    };

    for (const report of reports) {
      const activePriority =
        report.verifiedPriority ?? report.submittedPriority;
      counts[activePriority] += 1;
    }

    return counts;
  }, [reports]);

  const filteredRecentReports = useMemo(() => {
    const searchLower = filters.search.trim().toLowerCase();

    return reports
      .filter((report) => {
        const activePriority =
          report.verifiedPriority ?? report.submittedPriority;

        if (filters.status && report.status !== filters.status) {
          return false;
        }
        if (filters.priority && activePriority !== filters.priority) {
          return false;
        }
        if (searchLower) {
          const matchesSearch =
            report.id.toLowerCase().includes(searchLower) ||
            report.title.toLowerCase().includes(searchLower) ||
            report.reporterName.toLowerCase().includes(searchLower) ||
            report.category.toLowerCase().includes(searchLower);
          if (!matchesSearch) {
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
      })
      .slice(0, 6);
  }, [reports, filters]);

  const summaryCards = [
    {
      label: 'Total Laporan',
      value: stats.total,
      icon: ClipboardList,
      caption: 'Keseluruhan laporan periode aktif',
      indicator: `${stats.total - stats.pending} sudah ditinjau`,
      iconBg: 'bg-primary-dark/10 text-primary-dark',
    },
    {
      label: 'Menunggu Verifikasi',
      value: stats.pending,
      icon: Clock,
      caption: 'Belum diperiksa Kepala Gudang',
      indicator:
        stats.urgentPending > 0
          ? `${stats.urgentPending} prioritas Tinggi/Darurat`
          : 'Tidak ada antrean darurat',
      iconBg: 'bg-amber-100 text-amber-800',
    },
    {
      label: 'Sedang Ditindaklanjuti',
      value: stats.activeFollowUp,
      icon: Wrench,
      caption: 'Disetujui & proses perbaikan',
      indicator: 'Pemantauan tim lapangan',
      iconBg: 'bg-orange-100 text-orange-800',
    },
    {
      label: 'Selesai',
      value: stats.completed,
      icon: CheckCircle2,
      caption: 'Telah tuntas ditangani',
      indicator: `${Math.round((stats.completed / Math.max(stats.total, 1)) * 100)}% tingkat penyelesaian`,
      iconBg: 'bg-emerald-100 text-emerald-800',
    },
  ];

  const handleQuickApprove = (report: Report) => {
    const priority = report.verifiedPriority ?? report.submittedPriority;
    const points = QUICK_POINTS[priority];
    const updated = verifyReport(report.id, {
      decision: 'approve',
      verifiedPriority: priority,
      impact: QUICK_IMPACT[priority],
      points,
      verificationNote: '',
      followUpAction: 'action_required',
    });
    if (updated) {
      setApprovedNotice(
        `Laporan ${updated.id} (${updated.title}) berhasil disetujui (+${points} poin).`,
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* A. Welcome Section */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold tracking-tight text-primary-dark sm:text-2xl">
            Selamat Datang, Kepala Gudang
          </h2>
          <p className="text-sm text-neutral-dark/70">
            Berikut ringkasan laporan dan aktivitas gudang yang memerlukan
            perhatian Anda.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 rounded-xl border border-border bg-background px-4 py-2.5">
          <MapPin
            className="h-4 w-4 shrink-0 text-primary-dark"
            aria-hidden="true"
          />
          <div>
            <span className="block text-[11px] font-medium text-neutral-dark/60">
              Gudang Aktif
            </span>
            <span className="block font-display text-sm font-bold text-primary-dark">
              {user?.warehouse ?? ACTIVE_WAREHOUSE_NAME}
            </span>
          </div>
        </div>
      </section>

      {/* B. Summary Cards */}
      <section
        aria-label="Ringkasan Statistik Laporan"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardContent className="flex flex-col justify-between gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-neutral-dark/65">
                      {item.label}
                    </p>
                    <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums tracking-tight text-neutral-dark">
                      {item.value}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                      item.iconBg,
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                </div>

                <div className="border-t border-border pt-3 text-xs">
                  <p className="text-neutral-dark/70">{item.caption}</p>
                  <p className="mt-0.5 font-medium text-primary-dark">
                    {item.indicator}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* C. Priority Overview */}
      <section aria-labelledby="priority-overview-title">
        <Card>
          <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle id="priority-overview-title">
                Ringkasan Prioritas Penanganan
              </CardTitle>
              <CardDescription>
                Klasifikasi tingkat urgensi penanganan di luar kategori dan poin
                kontribusi.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {(['low', 'medium', 'high', 'emergency'] as const).map((level) => {
              const meta = PRIORITY_META[level];
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => navigate(`/reports?priority=${level}`)}
                  className={cn(
                    'flex flex-col justify-between rounded-xl border p-4 text-left transition-colors hover:brightness-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark',
                    meta.accentBorder,
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-neutral-dark">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-2.5 w-2.5 rounded-full',
                          meta.dotClass,
                        )}
                      />
                      {meta.label}
                    </span>
                    <span className="font-mono text-xl font-bold tabular-nums text-neutral-dark">
                      {priorityCounts[level]}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-dark/75">
                    {meta.description}
                  </p>
                </button>
              );
            })}
          </CardContent>
        </Card>
      </section>

      {/* D. Recent Reports */}
      <section aria-labelledby="recent-reports-title">
        <Card>
          <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle id="recent-reports-title">Laporan Terbaru</CardTitle>
              <CardDescription>
                Laporan Darurat dan Tinggi diprioritaskan di urutan teratas
                untuk verifikasi cepat.
              </CardDescription>
            </div>

            <Link to="/reports" className="shrink-0">
              <Button
                variant="outline"
                size="sm"
                rightIcon={
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                }
              >
                Lihat Semua Laporan
              </Button>
            </Link>
          </CardHeader>

          <CardContent className="space-y-4">
            {approvedNotice ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
              >
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  {approvedNotice}
                </span>
                <button
                  type="button"
                  onClick={() => setApprovedNotice(null)}
                  className="shrink-0 font-semibold text-emerald-800 hover:underline"
                >
                  Tutup
                </button>
              </div>
            ) : null}

            <ReportFilters
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(INITIAL_FILTERS)}
              showCategoryFilter={false}
              showDateFilter={false}
            />

            <ReportTable
              reports={filteredRecentReports}
              onQuickApprove={handleQuickApprove}
              onResetFilters={() => setFilters(INITIAL_FILTERS)}
            />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
