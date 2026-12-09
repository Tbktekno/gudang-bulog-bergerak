import { useCallback, useState } from 'react';
import { ReportConfirmation } from '@/components/report/ReportConfirmation';
import { ReportForm } from '@/components/report/ReportForm';
import { ReportSummaryPanel } from '@/components/report/ReportSummaryPanel';
import { MainLayout } from '@/layouts/MainLayout';
import type { SubmittedWarehouseReport } from '@/types/report';

const TOTAL_REQUIRED_FIELDS = 5;

export function ReportPage() {
  const [submittedReport, setSubmittedReport] =
    useState<SubmittedWarehouseReport | null>(null);
  const [completedCount, setCompletedCount] = useState(1);

  const handleProgressChange = useCallback((count: number) => {
    setCompletedCount(count);
  }, []);

  const handleSubmitted = useCallback((report: SubmittedWarehouseReport) => {
    setSubmittedReport(report);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCreateNew = useCallback(() => {
    setSubmittedReport(null);
    setCompletedCount(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <MainLayout>
      <div className="space-y-6 lg:space-y-8">
        <header className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-neutral-dark/65">
            <span>Pelaporan Kondisi Gudang</span>
            <span className="mx-2 text-neutral-dark/35" aria-hidden="true">
              ·
            </span>
            <span>Pegawai &amp; Mitra Operasional</span>
          </p>
          <h1 className="text-balance font-display text-2xl font-bold tracking-tight text-primary-dark sm:text-3xl lg:text-4xl">
            Formulir Laporan Kondisi Gudang
          </h1>
          <p className="text-sm leading-relaxed text-neutral-dark/75 sm:text-base">
            Laporkan kerusakan fasilitas, kendala kebersihan, potensi bahaya
            keselamatan kerja, maupun permasalahan operasional secara cepat dari
            lapangan.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="lg:sticky lg:top-20 lg:col-span-4">
            <ReportSummaryPanel
              completedRequiredCount={
                submittedReport ? TOTAL_REQUIRED_FIELDS : completedCount
              }
              totalRequiredCount={TOTAL_REQUIRED_FIELDS}
            />
          </div>

          <div className="lg:col-span-8">
            {submittedReport ? (
              <ReportConfirmation
                report={submittedReport}
                onCreateNew={handleCreateNew}
              />
            ) : (
              <ReportForm
                onSubmitted={handleSubmitted}
                onProgressChange={handleProgressChange}
              />
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
