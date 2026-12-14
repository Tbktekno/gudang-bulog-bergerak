import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  FileSearch,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PRIORITY_META, STATUS_META } from '@/data/mockReports';
import type { Report } from '@/types/report';
import { cn } from '@/utils/cn';

interface ReportTableProps {
  reports: Report[];
  emptyMessage?: string;
  onResetFilters?: () => void;
  onQuickApprove?: (report: Report) => void;
}

export function ReportTable({
  reports,
  emptyMessage = 'Tidak ada laporan yang sesuai dengan kriteria pencarian atau filter saat ini.',
  onResetFilters,
  onQuickApprove,
}: ReportTableProps) {
  const navigate = useNavigate();

  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background/60 px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-neutral-dark/50">
          <FileSearch className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-3 font-display text-sm font-semibold text-neutral-dark">
          Laporan Tidak Ditemukan
        </h3>
        <p className="mt-1 max-w-md text-xs leading-relaxed text-neutral-dark/65">
          {emptyMessage}
        </p>
        {onResetFilters ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="mt-4"
          >
            Tampilkan Semua Laporan
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      {/* Mobile Card List (< md) */}
      <div className="divide-y divide-border md:hidden">
        {reports.map((report) => {
          const activePriority =
            report.verifiedPriority ?? report.submittedPriority;
          const priorityInfo = PRIORITY_META[activePriority];
          const statusInfo = STATUS_META[report.status];
          const isUrgent =
            activePriority === 'emergency' || activePriority === 'high';

          return (
            <div
              key={report.id}
              onClick={() => navigate(`/reports/${report.id}`)}
              className={cn(
                'group cursor-pointer space-y-3 rounded-xl px-2 py-4 transition-colors hover:bg-primary/10',
                activePriority === 'emergency' &&
                  report.status === 'pending' &&
                  'bg-red-50/45 px-3 hover:bg-red-50/75',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-primary-dark">
                    {report.id}
                  </span>
                  <Badge
                    variant={priorityInfo.badgeVariant}
                    dotClass={priorityInfo.dotClass}
                  >
                    {priorityInfo.label}
                  </Badge>
                </div>
                <Badge variant={statusInfo.badgeVariant}>
                  {statusInfo.label}
                </Badge>
              </div>

              <div>
                <Link
                  to={`/reports/${report.id}`}
                  onClick={(event) => event.stopPropagation()}
                  className="font-display text-sm font-semibold text-neutral-dark group-hover:text-primary-dark group-hover:underline"
                >
                  {report.title}
                </Link>
                <p className="mt-1 text-xs text-neutral-dark/65">
                  <span>{report.category}</span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{report.reporterName}</span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums">
                    {format(new Date(report.createdAt), 'd MMM yyyy, HH:mm', {
                      locale: idLocale,
                    })}
                  </span>
                </p>
                {report.fieldAction === 'resolved' ? (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                    <Award className="h-3 w-3" aria-hidden="true" />
                    Tuntas di lapangan
                  </span>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-2">
                {isUrgent && report.status === 'pending' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    Perlu perhatian segera
                  </span>
                ) : (
                  <span className="text-xs text-neutral-dark/55">
                    {report.location}
                  </span>
                )}

                <div className="flex items-center gap-2">
                  {report.status === 'pending' && onQuickApprove ? (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onQuickApprove(report);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary-dark px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-dark/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Setujui</span>
                    </button>
                  ) : null}

                  <Link
                    to={`/reports/${report.id}`}
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-primary-dark transition-colors hover:bg-primary/10"
                  >
                    <span>Detail</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop / Tablet Data Table (>= md) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-background/80 text-xs font-semibold text-neutral-dark/70">
              <th className="whitespace-nowrap px-4 py-3">ID Laporan</th>
              <th className="px-4 py-3">Judul Laporan</th>
              <th className="whitespace-nowrap px-4 py-3">Kategori</th>
              <th className="whitespace-nowrap px-4 py-3">Pelapor</th>
              <th className="whitespace-nowrap px-4 py-3">Tanggal</th>
              <th className="whitespace-nowrap px-4 py-3">Prioritas</th>
              <th className="whitespace-nowrap px-4 py-3">Status</th>
              <th className="whitespace-nowrap px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reports.map((report) => {
              const activePriority =
                report.verifiedPriority ?? report.submittedPriority;
              const priorityInfo = PRIORITY_META[activePriority];
              const statusInfo = STATUS_META[report.status];
              const isPendingEmergency =
                activePriority === 'emergency' && report.status === 'pending';

              return (
                <tr
                  key={report.id}
                  tabIndex={0}
                  onClick={() => navigate(`/reports/${report.id}`)}
                  onKeyDown={(event) => {
                    if (
                      event.target === event.currentTarget &&
                      (event.key === 'Enter' || event.key === ' ')
                    ) {
                      event.preventDefault();
                      navigate(`/reports/${report.id}`);
                    }
                  }}
                  className={cn(
                    'group cursor-pointer transition-colors hover:bg-primary/10 focus-visible:bg-primary/10 focus-visible:outline-none',
                    isPendingEmergency && 'bg-red-50/40 hover:bg-red-50/75',
                  )}
                >
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-primary-dark">
                    {report.id}
                  </td>
                  <td className="max-w-xs px-4 py-3.5">
                    <Link
                      to={`/reports/${report.id}`}
                      onClick={(event) => event.stopPropagation()}
                      className="block font-medium text-neutral-dark group-hover:text-primary-dark group-hover:underline"
                    >
                      {report.title}
                    </Link>
                    <span className="block truncate text-xs text-neutral-dark/55">
                      {report.location}
                    </span>
                    {report.fieldAction === 'resolved' ? (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                        <Award className="h-3 w-3" aria-hidden="true" />
                        Tuntas di lapangan
                      </span>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-neutral-dark/80">
                    {report.category}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-neutral-dark">
                    {report.reporterName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-neutral-dark/70">
                    {format(new Date(report.createdAt), 'dd MMM yyyy', {
                      locale: idLocale,
                    })}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <Badge
                      variant={priorityInfo.badgeVariant}
                      dotClass={priorityInfo.dotClass}
                    >
                      {priorityInfo.label}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <Badge variant={statusInfo.badgeVariant}>
                      {statusInfo.label}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      {report.status === 'pending' && onQuickApprove ? (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onQuickApprove(report);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary-dark px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-dark/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
                        >
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Setujui</span>
                        </button>
                      ) : null}

                      <Link
                        to={`/reports/${report.id}`}
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-primary-dark transition-colors hover:border-primary-dark/30 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
                      >
                        <span>Detail</span>
                        <ArrowRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
