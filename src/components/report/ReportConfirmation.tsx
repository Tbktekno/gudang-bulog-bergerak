import { motion } from 'framer-motion';
import { Check, CheckCircle2, Copy, Plus } from 'lucide-react';
import { useState } from 'react';
import { getFieldActionLabel } from '@/constants/report';
import {
  buildReportSummaryText,
  formatReportTimestamp,
} from '@/services/reportService';
import type { SubmittedWarehouseReport } from '@/types/report';

interface ReportConfirmationProps {
  report: SubmittedWarehouseReport;
  onCreateNew: () => void;
}

export function ReportConfirmation({
  report,
  onCreateNew,
}: ReportConfirmationProps) {
  const [copied, setCopied] = useState(false);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildReportSummaryText(report));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8"
      aria-live="polite"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-primary-dark">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-dark/60">
            <span className="font-mono font-semibold tabular-nums text-primary-dark">
              {report.ticketCode}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{formatReportTimestamp(report.submittedAt)} WIB</span>
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-primary-dark sm:text-2xl">
            Laporan Kondisi Berhasil Dicatat
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-neutral-dark/70">
            {report.syncedToBackend
              ? 'Laporan telah tersimpan di Firebase Firestore. Gunakan tombol salin bila perlu membagikan ringkasan laporan ke koordinasi lapangan.'
              : 'Ringkasan laporan Anda telah tersimpan. Gunakan tombol salin bila perlu membagikan laporan ini ke koordinasi lapangan.'}
          </p>
        </div>
      </div>

      <dl className="mt-6 divide-y divide-border border-y border-border">
        <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-neutral-dark/60">
            1. Nama Pelapor
          </dt>
          <dd className="text-sm font-medium text-neutral-dark sm:col-span-2">
            {report.reporterName}
          </dd>
        </div>

        <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-neutral-dark/60">
            2. Unit / Lokasi
          </dt>
          <dd className="text-sm font-medium text-neutral-dark sm:col-span-2">
            {report.unitLocation}
          </dd>
        </div>

        <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-neutral-dark/60">
            3. Urgensi
          </dt>
          <dd className="text-sm font-semibold text-primary-dark sm:col-span-2">
            {report.urgency}
          </dd>
        </div>

        <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-neutral-dark/60">
            4. Judul Laporan
          </dt>
          <dd className="text-sm font-semibold text-neutral-dark sm:col-span-2">
            {report.title}
          </dd>
        </div>

        <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-neutral-dark/60">
            5. Deskripsi
          </dt>
          <dd className="whitespace-pre-line text-sm leading-relaxed text-neutral-dark/85 sm:col-span-2">
            {report.description}
          </dd>
        </div>

        <div className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-neutral-dark/60">6. Aksi</dt>
          <dd className="text-sm font-medium text-neutral-dark sm:col-span-2">
            <span className="font-semibold">
              {getFieldActionLabel(report.fieldAction)}
            </span>
            {report.fieldAction === 'resolved' ? (
              <span className="ml-2 inline-flex items-center rounded-md border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                Dapat dinilai bonus oleh Kagud
              </span>
            ) : null}
          </dd>
        </div>

        <div className="grid gap-2 py-3.5 sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-neutral-dark/60">
            7. Foto / Bukti
          </dt>
          <dd className="sm:col-span-2">
            {report.evidencePhotos.length === 0 ? (
              <span className="text-sm text-neutral-dark/60">
                Tidak ada foto dilampirkan
              </span>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {report.evidencePhotos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-lg border border-border bg-background"
                  >
                    <img
                      src={photo.remoteUrl || photo.previewUrl}
                      alt={`Lampiran laporan ${index + 1}`}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium text-neutral-dark transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
        >
          {copied ? (
            <>
              <Check
                className="h-4 w-4 shrink-0 text-primary-dark"
                aria-hidden="true"
              />
              <span>Ringkasan Disalin</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Salin Ringkasan</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary-dark px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark focus-visible:ring-offset-2 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Buat Laporan Baru</span>
        </button>
      </div>
    </motion.section>
  );
}
