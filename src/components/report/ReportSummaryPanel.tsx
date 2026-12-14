import { REPORT_SCOPE_ITEMS, URGENCY_OPTIONS } from '@/constants/report';

interface ReportSummaryPanelProps {
  completedRequiredCount: number;
  totalRequiredCount: number;
}

export function ReportSummaryPanel({
  completedRequiredCount,
  totalRequiredCount,
}: ReportSummaryPanelProps) {
  const progressPercent = Math.round(
    (completedRequiredCount / totalRequiredCount) * 100,
  );

  return (
    <aside className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-neutral-dark">
            Kelengkapan Laporan
          </h2>
          <span className="font-mono text-xs font-medium tabular-nums text-primary-dark">
            {completedRequiredCount}/{totalRequiredCount} wajib
          </span>
        </div>

        <div
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-background"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Persentase kelengkapan formulir laporan"
        >
          <div
            className="h-full rounded-full bg-primary-dark transition-transform duration-200 ease-out"
            style={{
              width: '100%',
              transform: `translateX(-${100 - progressPercent}%)`,
            }}
          />
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-neutral-dark/65">
          Lengkapi nama pelapor, unit atau lokasi gudang, urgensi, judul,
          deskripsi kondisi, serta aksi penanganan sebelum mengirim.
        </p>

        <div className="mt-6 hidden border-t border-border pt-5 lg:block">
          <h3 className="font-display text-sm font-semibold text-neutral-dark">
            Cakupan Temuan Gudang
          </h3>
          <ul className="mt-3 divide-y divide-border/70">
            {REPORT_SCOPE_ITEMS.map((item) => (
              <li key={item.title} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-xs font-semibold text-neutral-dark">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-dark/65">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 hidden border-t border-border pt-5 lg:block">
          <h3 className="font-display text-sm font-semibold text-neutral-dark">
            Acuan Tingkat Urgensi
          </h3>
          <dl className="mt-3 space-y-2.5">
            {URGENCY_OPTIONS.map((item) => (
              <div key={item.value} className="text-xs leading-relaxed">
                <dt className="inline font-semibold text-primary-dark">
                  {item.label}
                </dt>
                <span
                  className="mx-1.5 text-neutral-dark/40"
                  aria-hidden="true"
                >
                  ·
                </span>
                <dd className="inline text-neutral-dark/70">{item.guidance}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </aside>
  );
}
