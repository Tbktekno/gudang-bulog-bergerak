import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, RotateCcw, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { FieldActionSelector } from '@/components/report/FieldActionSelector';
import { PhotoEvidenceUpload } from '@/components/report/PhotoEvidenceUpload';
import { UrgencySelector } from '@/components/report/UrgencySelector';
import { WAREHOUSE_LOCATIONS } from '@/constants/report';
import { submitReportToBackend } from '@/services/reportService';
import type {
  SubmittedWarehouseReport,
  WarehouseReportFormValues,
} from '@/types/report';
import { cn } from '@/utils/cn';
import { warehouseReportSchema } from '@/utils/reportSchema';

interface ReportFormProps {
  onSubmitted: (report: SubmittedWarehouseReport) => void;
  onProgressChange: (completedCount: number) => void;
}

const DEFAULT_VALUES: WarehouseReportFormValues = {
  reporterName: '',
  unitLocation: '',
  urgency: 'Sedang',
  title: '',
  description: '',
  fieldAction: 'unresolved',
  evidencePhotos: [],
};

export function ReportForm({ onSubmitted, onProgressChange }: ReportFormProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WarehouseReportFormValues>({
    resolver: zodResolver(warehouseReportSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const [reporterName, unitLocation, urgency, title, description, fieldAction] =
    useWatch({
      control,
      name: [
        'reporterName',
        'unitLocation',
        'urgency',
        'title',
        'description',
        'fieldAction',
      ],
    });

  useEffect(() => {
    const completed = [
      (reporterName ?? '').trim().length >= 2,
      (unitLocation ?? '').trim().length >= 2,
      Boolean(urgency),
      (title ?? '').trim().length >= 5,
      (description ?? '').trim().length >= 10,
      Boolean(fieldAction),
    ].filter(Boolean).length;

    onProgressChange(completed);
  }, [
    reporterName,
    unitLocation,
    urgency,
    title,
    description,
    fieldAction,
    onProgressChange,
  ]);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const descriptionLength = (description ?? '').length;

  const onSubmit = async (values: WarehouseReportFormValues) => {
    setSubmitError(null);
    try {
      const saved = await submitReportToBackend(values);
      onSubmitted(saved);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Gagal mengirim laporan ke server. Silakan coba kembali.',
      );
    }
  };

  const handleReset = () => {
    setSubmitError(null);
    reset(DEFAULT_VALUES);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8"
    >
      <div className="space-y-7">
        {/* Bagian 01: Identitas & Lokasi */}
        <section aria-labelledby="section-identitas">
          <div className="mb-4">
            <h2
              id="section-identitas"
              className="font-display text-base font-semibold text-primary-dark"
            >
              01. Identitas &amp; Lokasi Pelapor
            </h2>
            <p className="mt-0.5 text-xs text-neutral-dark/65">
              Isi nama petugas dan pilih unit/lokasi gudang tempat kondisi
              ditemukan.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="reporterName"
                className="block text-sm font-medium text-neutral-dark"
              >
                1. Nama <span className="text-red-600">*</span>
              </label>
              <input
                id="reporterName"
                type="text"
                autoComplete="name"
                placeholder="Contoh: Budi Santoso"
                aria-invalid={Boolean(errors.reporterName)}
                aria-describedby={
                  errors.reporterName ? 'reporterName-error' : undefined
                }
                {...register('reporterName')}
                className={cn(
                  'min-h-[48px] w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-neutral-dark placeholder:text-neutral-dark/40 focus:outline-none focus:ring-2',
                  errors.reporterName
                    ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                    : 'border-border focus:border-primary-dark focus:ring-primary/30',
                )}
              />
              {errors.reporterName ? (
                <p
                  id="reporterName-error"
                  role="alert"
                  className="text-xs font-medium text-red-700"
                >
                  {errors.reporterName.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="unitLocation"
                className="block text-sm font-medium text-neutral-dark"
              >
                2. Unit / Lokasi <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="unitLocation"
                  aria-invalid={Boolean(errors.unitLocation)}
                  aria-describedby={
                    errors.unitLocation ? 'unitLocation-error' : undefined
                  }
                  {...register('unitLocation')}
                  className={cn(
                    'min-h-[48px] w-full appearance-none rounded-xl border bg-surface py-2.5 pl-3.5 pr-10 text-sm text-neutral-dark focus:outline-none focus:ring-2',
                    errors.unitLocation
                      ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                      : 'border-border focus:border-primary-dark focus:ring-primary/30',
                  )}
                >
                  <option value="">Pilih unit / lokasi gudang</option>
                  {WAREHOUSE_LOCATIONS.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-dark/50"
                  aria-hidden="true"
                />
              </div>
              {errors.unitLocation ? (
                <p
                  id="unitLocation-error"
                  role="alert"
                  className="text-xs font-medium text-red-700"
                >
                  {errors.unitLocation.message}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* Bagian 02: Urgensi & Detail Kondisi */}
        <section
          aria-labelledby="section-detail"
          className="border-t border-border pt-6"
        >
          <div className="mb-4">
            <h2
              id="section-detail"
              className="font-display text-base font-semibold text-primary-dark"
            >
              02. Urgensi &amp; Detail Kondisi
            </h2>
            <p className="mt-0.5 text-xs text-neutral-dark/65">
              Tentukan tingkat urgensi dan jelaskan temuan secara ringkas namun
              jelas.
            </p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <span className="block text-sm font-medium text-neutral-dark">
                3. Urgensi <span className="text-red-600">*</span>
              </span>
              <Controller
                control={control}
                name="urgency"
                render={({ field }) => (
                  <UrgencySelector
                    value={field.value}
                    onChange={field.onChange}
                    hasError={Boolean(errors.urgency)}
                  />
                )}
              />
              {errors.urgency ? (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {errors.urgency.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="title"
                className="block text-sm font-medium text-neutral-dark"
              >
                4. Judul Laporan <span className="text-red-600">*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="Contoh: Kebocoran atap dekat tumpukan palet sisi timur"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'title-error' : undefined}
                {...register('title')}
                className={cn(
                  'min-h-[48px] w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-neutral-dark placeholder:text-neutral-dark/40 focus:outline-none focus:ring-2',
                  errors.title
                    ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                    : 'border-border focus:border-primary-dark focus:ring-primary/30',
                )}
              />
              {errors.title ? (
                <p
                  id="title-error"
                  role="alert"
                  className="text-xs font-medium text-red-700"
                >
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-neutral-dark"
                >
                  5. Deskripsi <span className="text-red-600">*</span>
                </label>
                <span className="font-mono text-xs tabular-nums text-neutral-dark/55">
                  {descriptionLength}/1500
                </span>
              </div>
              <textarea
                id="description"
                rows={4}
                placeholder="Jelaskan kondisi yang terjadi, titik lokasi spesifik, dampak terhadap operasional/keselamatan, dan tindakan sementara jika ada..."
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? 'description-error' : undefined
                }
                {...register('description')}
                className={cn(
                  'min-h-[124px] w-full resize-y rounded-xl border bg-surface px-3.5 py-3 text-sm leading-relaxed text-neutral-dark placeholder:text-neutral-dark/40 focus:outline-none focus:ring-2',
                  errors.description
                    ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                    : 'border-border focus:border-primary-dark focus:ring-primary/30',
                )}
              />
              {errors.description ? (
                <p
                  id="description-error"
                  role="alert"
                  className="text-xs font-medium text-red-700"
                >
                  {errors.description.message}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* Bagian 03: Aksi Penanganan */}
        <section
          aria-labelledby="section-aksi"
          className="border-t border-border pt-6"
        >
          <div className="mb-4">
            <h2
              id="section-aksi"
              className="font-display text-base font-semibold text-primary-dark"
            >
              03. Aksi Penanganan
            </h2>
            <p className="mt-0.5 text-xs text-neutral-dark/65">
              Tandai apakah temuan sudah ditangani langsung di lapangan. Status
              &ldquo;Sudah Diselesaikan&rdquo; dapat dipertimbangkan untuk bonus
              poin oleh Kepala Gudang saat verifikasi.
            </p>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-neutral-dark">
              6. Aksi <span className="text-red-600">*</span>
            </span>
            <Controller
              control={control}
              name="fieldAction"
              render={({ field }) => (
                <FieldActionSelector
                  value={field.value}
                  onChange={field.onChange}
                  hasError={Boolean(errors.fieldAction)}
                />
              )}
            />
            {errors.fieldAction ? (
              <p role="alert" className="text-xs font-medium text-red-700">
                {errors.fieldAction.message}
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-neutral-dark/55">
                Pilih salah satu status. Bonus poin, bila ada, ditentukan
                sepenuhnya oleh Kepala Gudang saat verifikasi.
              </p>
            )}
          </div>
        </section>

        {/* Bagian 04: Foto / Bukti */}
        <section
          aria-labelledby="section-bukti"
          className="border-t border-border pt-6"
        >
          <div className="mb-4">
            <h2
              id="section-bukti"
              className="font-display text-base font-semibold text-primary-dark"
            >
              04. Foto / Bukti
            </h2>
            <p className="mt-0.5 text-xs text-neutral-dark/65">
              Sertakan dokumentasi visual agar tim teknis lebih cepat menilai
              kebutuhan penanganan.
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-neutral-dark">
              7. Foto / Bukti
            </span>
            <Controller
              control={control}
              name="evidencePhotos"
              render={({ field }) => (
                <PhotoEvidenceUpload
                  photos={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.evidencePhotos ? (
              <p role="alert" className="text-xs font-medium text-red-700">
                {errors.evidencePhotos.message}
              </p>
            ) : null}
          </div>
        </section>
      </div>

      {submitError ? (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
        >
          {submitError}
        </div>
      ) : null}

      {/* Tombol Aksi Form */}
      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={handleReset}
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium text-neutral-dark/80 transition-colors hover:bg-background hover:text-neutral-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Reset Formulir</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary-dark px-7 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-primary-dark/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[210px]"
        >
          <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isSubmitting ? 'Mengirim Laporan...' : 'Kirim Laporan'}</span>
        </button>
      </div>
    </form>
  );
}
