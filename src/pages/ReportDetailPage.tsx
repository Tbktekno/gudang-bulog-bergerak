import {
  ArrowLeft,
  CheckCircle2,
  FileWarning,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReportDetail } from '@/components/reports/ReportDetail';
import { VerificationForm } from '@/components/reports/VerificationForm';
import { Button } from '@/components/ui/Button';
import { useAppState } from '@/hooks/useAppState';
import type { VerificationPayload } from '@/types/report';

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { getReportById, verifyReport } = useAppState();
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const report = id ? getReportById(id) : undefined;

  if (!report) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <FileWarning className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-lg font-bold text-neutral-dark">
          Data Laporan Tidak Ditemukan
        </h2>
        <p className="mt-1.5 text-sm text-neutral-dark/70">
          Laporan dengan ID{' '}
          <span className="font-mono font-semibold">{id}</span> tidak tersedia
          pada data laporan saat ini.
        </p>
        <div className="mt-6">
          <Link to="/reports">
            <Button
              variant="primary"
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            >
              Kembali ke Laporan Masuk
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const activePriority = report.verifiedPriority ?? report.submittedPriority;
  const isEmergency = activePriority === 'emergency';

  const handleSubmitVerification = (payload: VerificationPayload) => {
    const updated = verifyReport(report.id, payload);
    if (updated) {
      setFeedbackMessage(
        payload.decision === 'approve'
          ? `Laporan ${updated.id} berhasil disetujui dengan ${updated.points ?? 0} poin kontribusi${
              (updated.fieldBonusPoints ?? 0) > 0
                ? ` (termasuk bonus dari Kagud +${updated.fieldBonusPoints} poin)`
                : ''
            }.`
          : `Laporan ${updated.id} berhasil ditandai Ditolak beserta alasan penolakan.`,
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/reports"
          className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-neutral-dark transition-colors hover:bg-background"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Daftar Laporan</span>
        </Link>
      </div>

      {/* Notifikasi Keberhasilan Verifikasi */}
      {feedbackMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Verifikasi Berhasil Disimpan</p>
            <p className="mt-0.5 text-xs text-emerald-800">{feedbackMessage}</p>
          </div>
        </div>
      ) : null}

      {/* Penanda Visual Kuat untuk Prioritas Darurat */}
      {isEmergency ? (
        <div
          role="alert"
          className="flex items-start gap-3.5 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-red-950"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-700 text-white">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-red-900">
              PRIORITAS DARURAT — TINDAKAN KESELAMATAN SEGERA
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-red-900/90">
              Laporan ini berpotensi membahayakan keselamatan kerja atau
              menimbulkan kerugian serius pada stok gudang. Penanganan
              keselamatan di lapangan tidak boleh menunggu jadwal briefing.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <ReportDetail report={report} />
        </div>

        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <VerificationForm
            key={report.id}
            report={report}
            onSubmitVerification={handleSubmitVerification}
          />
        </div>
      </div>
    </div>
  );
}
