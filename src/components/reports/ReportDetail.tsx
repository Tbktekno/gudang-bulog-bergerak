import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import {
  Building2,
  CalendarClock,
  CameraOff,
  CheckCircle2,
  Expand,
  MapPin,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { getFieldActionLabel, getFieldActionOption } from '@/constants/report';
import { PRIORITY_META, STATUS_META } from '@/data/mockReports';
import type { Report } from '@/types/report';

interface ReportDetailProps {
  report: Report;
}

export function ReportDetail({ report }: ReportDetailProps) {
  const [photoLoadError, setPhotoLoadError] = useState(false);
  const [activeLightboxUrl, setActiveLightboxUrl] = useState<string | null>(
    null,
  );

  const evidenceGallery =
    report.evidenceUrls && report.evidenceUrls.length > 0
      ? report.evidenceUrls
      : report.photoUrl
        ? [report.photoUrl]
        : [];

  const submittedPriorityInfo = PRIORITY_META[report.submittedPriority];
  const verifiedPriorityInfo = report.verifiedPriority
    ? PRIORITY_META[report.verifiedPriority]
    : null;
  const statusInfo = STATUS_META[report.status];
  const fieldActionInfo = getFieldActionOption(report.fieldAction);
  const fieldBonusPoints = report.fieldBonusPoints ?? 0;

  return (
    <div className="space-y-6">
      {/* A. Informasi Pelapor */}
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Informasi Pelapor &amp; Lokasi</CardTitle>
          <Badge variant={statusInfo.badgeVariant}>{statusInfo.label}</Badge>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <User
                className="mt-0.5 h-4 w-4 shrink-0 text-neutral-dark/45"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs text-neutral-dark/60">Nama Pelapor</dt>
                <dd className="mt-0.5 text-sm font-semibold text-neutral-dark">
                  {report.reporterName}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CalendarClock
                className="mt-0.5 h-4 w-4 shrink-0 text-neutral-dark/45"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs text-neutral-dark/60">
                  ID &amp; Waktu Laporan
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-primary-dark">
                  {report.id}
                </dd>
                <p className="font-mono text-xs tabular-nums text-neutral-dark/65">
                  {format(new Date(report.createdAt), 'd MMM yyyy, HH:mm', {
                    locale: idLocale,
                  })}{' '}
                  WITA
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:col-span-2 lg:col-span-1">
              <Building2
                className="mt-0.5 h-4 w-4 shrink-0 text-neutral-dark/45"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs text-neutral-dark/60">
                  Gudang &amp; Area
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-neutral-dark">
                  {report.warehouse}
                </dd>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-neutral-dark/70">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{report.location}</span>
                </p>
              </div>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* B. Informasi Laporan */}
      <Card>
        <CardHeader>
          <CardTitle>Informasi Laporan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-dark/65">
              <span className="font-semibold text-primary-dark">
                {report.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>Prioritas Awal Pelapor:</span>
              <Badge
                variant={submittedPriorityInfo.badgeVariant}
                dotClass={submittedPriorityInfo.dotClass}
              >
                {submittedPriorityInfo.label}
              </Badge>
            </div>

            <h3 className="font-display text-lg font-bold tracking-tight text-neutral-dark sm:text-xl">
              {report.title}
            </h3>
          </div>

          <div className="border-t border-border pt-4">
            <h4 className="text-xs font-semibold text-neutral-dark/65">
              Deskripsi Kondisi
            </h4>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-dark/90">
              {report.description}
            </p>
          </div>

          <div className="border-t border-border pt-4">
            <h4 className="text-xs font-semibold text-neutral-dark/65">
              Aksi Penanganan Temuan
            </h4>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {fieldActionInfo ? (
                <Badge
                  variant={fieldActionInfo.badgeVariant}
                  dotClass={fieldActionInfo.dotClass}
                >
                  {fieldActionInfo.label}
                </Badge>
              ) : (
                <span className="text-sm text-neutral-dark/60">
                  {getFieldActionLabel(report.fieldAction)}
                </span>
              )}

              {report.fieldAction === 'resolved' &&
              report.status !== 'rejected' ? (
                <span className="text-xs font-medium text-emerald-800">
                  {report.status === 'pending'
                    ? 'Dapat dinilai bonus poin oleh Kepala Gudang saat verifikasi.'
                    : fieldBonusPoints > 0
                      ? `Termasuk bonus dari Kepala Gudang +${fieldBonusPoints} poin.`
                      : 'Tidak ada bonus tambahan dari Kepala Gudang.'}
                </span>
              ) : null}
            </div>
            {fieldActionInfo ? (
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-dark/65">
                {fieldActionInfo.description}
              </p>
            ) : null}
          </div>

          <div className="border-t border-border pt-4">
            <h4 className="text-xs font-semibold text-neutral-dark/65">
              Foto Bukti Lapangan
            </h4>

            {evidenceGallery.length > 0 && !photoLoadError ? (
              <div className="mt-2.5 space-y-2.5">
                <div className="overflow-hidden rounded-xl border border-border bg-background">
                  <div className="relative">
                    <img
                      src={evidenceGallery[0]}
                      alt={`Foto bukti laporan ${report.id}: ${report.title}`}
                      referrerPolicy="no-referrer"
                      onError={() => setPhotoLoadError(true)}
                      className="max-h-80 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setActiveLightboxUrl(evidenceGallery[0])}
                      className="absolute bottom-3 right-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-neutral-dark/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-neutral-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Perbesar Foto</span>
                    </button>
                  </div>
                </div>

                {evidenceGallery.length > 1 ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {evidenceGallery.slice(1).map((url, idx) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setActiveLightboxUrl(url)}
                        className="overflow-hidden rounded-lg border border-border bg-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
                      >
                        <img
                          src={url}
                          alt={`Lampiran tambahan ${idx + 2}`}
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-dashed border-border bg-background/70 px-4 py-6 text-xs text-neutral-dark/60">
                <CameraOff className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {photoLoadError
                    ? 'Foto bukti tidak dapat dimuat.'
                    : 'Pelapor tidak melampirkan foto bukti pada laporan ini.'}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Hasil Verifikasi Sebelumnya (jika sudah pernah diverifikasi) */}
      {report.status !== 'pending' && report.verifiedAt ? (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 text-primary-dark"
                aria-hidden="true"
              />
              <CardTitle>Catatan &amp; Hasil Verifikasi Kagud</CardTitle>
            </div>
            <span className="font-mono text-xs tabular-nums text-neutral-dark/60">
              {format(new Date(report.verifiedAt), 'd MMM yyyy, HH:mm', {
                locale: idLocale,
              })}
            </span>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-neutral-dark/60">Status</dt>
                <dd className="mt-1">
                  <Badge variant={statusInfo.badgeVariant}>
                    {statusInfo.label}
                  </Badge>
                </dd>
              </div>

              <div>
                <dt className="text-xs text-neutral-dark/60">
                  Prioritas Penanganan
                </dt>
                <dd className="mt-1">
                  {verifiedPriorityInfo ? (
                    <Badge
                      variant={verifiedPriorityInfo.badgeVariant}
                      dotClass={verifiedPriorityInfo.dotClass}
                    >
                      {verifiedPriorityInfo.label}
                    </Badge>
                  ) : (
                    <span className="text-sm text-neutral-dark">-</span>
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-neutral-dark/60">
                  Poin Kontribusi
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-primary-dark">
                  {report.status === 'rejected'
                    ? 'Tidak diberikan (Ditolak)'
                    : `${report.points ?? 0} poin`}
                </dd>
                {report.status !== 'rejected' &&
                (report.fieldBonusPoints ?? 0) > 0 ? (
                  <p className="mt-0.5 text-[11px] font-medium text-emerald-800">
                    Termasuk bonus dari Kepala Gudang +{report.fieldBonusPoints}{' '}
                    poin
                  </p>
                ) : null}
              </div>
            </dl>

            {report.verificationNote ? (
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-xs font-semibold text-neutral-dark/60">
                  Catatan Kepala Gudang ({report.verifiedBy ?? 'Kagud'})
                </p>
                <p className="mt-1 text-sm leading-relaxed text-neutral-dark">
                  {report.verificationNote}
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {/* Lightbox Modal */}
      {activeLightboxUrl ? (
        <Modal
          open={Boolean(activeLightboxUrl)}
          onClose={() => setActiveLightboxUrl(null)}
          title={`Foto Bukti · ${report.id}`}
          description={report.title}
          maxWidthClass="max-w-3xl"
        >
          <img
            src={activeLightboxUrl}
            alt={`Pratinjau penuh bukti ${report.id}`}
            className="max-h-[70vh] w-full rounded-xl bg-background object-contain"
          />
        </Modal>
      ) : null}
    </div>
  );
}
