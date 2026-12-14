import { Construction } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';

export function RewardsPage() {
  return (
    <div className="space-y-8">
      {/* Page Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-primary-dark">
            Program Apresiasi Kontributor
          </p>
          <h2 className="font-display text-xl font-bold tracking-tight text-neutral-dark sm:text-2xl">
            Reward &amp; Apresiasi
          </h2>
          <p className="text-sm text-neutral-dark/70">
            Program reward dan apresiasi kontributor akan tersedia setelah
            pengembangan selesai.
          </p>
        </div>

        <Badge
          variant="warning"
          className="shrink-0 self-start sm:self-center"
          icon={<Construction className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Dalam Pengembangan
        </Badge>
      </section>

      {/* Empty State */}
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center sm:py-20">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Construction className="h-7 w-7" aria-hidden="true" />
          </span>
          <div className="max-w-md space-y-1.5">
            <h3 className="font-display text-base font-semibold tracking-tight text-neutral-dark">
              Halaman Reward &amp; Apresiasi Masih Dalam Pengembangan
            </h3>
            <p className="text-sm text-neutral-dark/65">
              Katalog reward, kandidat penerima, dan riwayat kualifikasi belum
              ditampilkan. Konten akan diaktifkan kembali setelah fitur ini
              selesai dikembangkan.
            </p>
          </div>
          <Badge variant="neutral" dotClass="bg-amber-500">
            Status: Development
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
}
