import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Coins,
  FileWarning,
  IdCard,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { PRIORITY_META, STATUS_META } from '@/data/mockReports';
import { useAppState } from '@/hooks/useAppState';
import { cn } from '@/utils/cn';
import {
  buildPointTransactions,
  computeLeaderboard,
  mergeAllContributorReports,
} from '@/utils/contributionHelpers';

export function ContributorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { reports } = useAppState();
  const [activeTab, setActiveTab] = useState<'reports' | 'transactions'>(
    'reports',
  );

  const allContributors = useMemo(
    () => computeLeaderboard(reports, 'all_time'),
    [reports],
  );

  const contributor = allContributors.find((item) => item.id === id);

  const userReports = useMemo(() => {
    if (!contributor) {
      return [];
    }
    return mergeAllContributorReports(reports)
      .filter((item) => item.userId === contributor.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [reports, contributor]);

  const pointTransactions = useMemo(
    () => buildPointTransactions(userReports),
    [userReports],
  );

  if (!contributor) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <FileWarning className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-lg font-bold text-neutral-dark">
          Data Kontributor Tidak Ditemukan
        </h2>
        <p className="mt-1.5 text-sm text-neutral-dark/70">
          Pengguna dengan ID{' '}
          <span className="font-mono font-semibold">{id}</span> tidak terdaftar
          pada data simulasi saat ini.
        </p>
        <div className="mt-6">
          <Link to="/leaderboard">
            <Button
              variant="primary"
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            >
              Kembali ke Leaderboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const approvalRate =
    contributor.totalReports > 0
      ? Math.round(
          (contributor.approvedReports / contributor.totalReports) * 100,
        )
      : 0;

  const statTiles = [
    {
      label: 'Total Poin',
      value: contributor.totalPoints,
      accent: 'text-primary-dark',
    },
    {
      label: 'Total Laporan Dibuat',
      value: contributor.totalReports,
      accent: 'text-neutral-dark',
    },
    {
      label: 'Laporan Disetujui',
      value: contributor.approvedReports,
      accent: 'text-emerald-700',
    },
    {
      label: 'Laporan Ditolak',
      value: contributor.rejectedReports,
      accent: 'text-red-700',
    },
    {
      label: 'Persentase Disetujui',
      value: `${approvalRate}%`,
      accent: 'text-primary-dark',
    },
    {
      label: 'Telah Ditindaklanjuti',
      value: contributor.followedUpReports,
      accent: 'text-orange-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/leaderboard"
          className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-neutral-dark transition-colors hover:bg-background"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Leaderboard</span>
        </Link>
      </div>

      {/* Profil Kontributor */}
      <Card>
        <CardContent className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-dark font-display text-lg font-bold text-accent"
            >
              {contributor.avatarInitials}
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold tracking-tight text-neutral-dark">
                {contributor.name}
              </h2>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-neutral-dark/65">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <IdCard className="h-3.5 w-3.5" aria-hidden="true" />
                  {contributor.id}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {contributor.warehouse}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Bergabung{' '}
                  {format(new Date(contributor.joinedAt), 'd MMM yyyy', {
                    locale: idLocale,
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-background px-4 py-3 text-left sm:text-right">
            <span className="block text-[11px] font-medium text-neutral-dark/60">
              Peringkat Keseluruhan
            </span>
            <span className="mt-0.5 block font-mono text-2xl font-bold tabular-nums text-primary-dark">
              #{contributor.rank}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Statistik Kontribusi */}
      <section
        aria-label="Statistik Kontribusi Pengguna"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {statTiles.map((tile) => (
          <Card key={tile.label}>
            <CardContent className="p-4">
              <p className="text-xs font-medium text-neutral-dark/65">
                {tile.label}
              </p>
              <p
                className={cn(
                  'mt-1.5 font-mono text-2xl font-bold tabular-nums',
                  tile.accent,
                )}
              >
                {tile.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Riwayat Kontribusi & Transaksi Poin */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle>Riwayat Kontribusi &amp; Poin</CardTitle>
            <p className="mt-0.5 text-xs text-neutral-dark/65">
              Hanya laporan yang disetujui Kepala Gudang yang menghasilkan poin
              kontribusi.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Tampilan riwayat kontributor"
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-background p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reports'}
              onClick={() => setActiveTab('reports')}
              className={cn(
                'min-h-[34px] whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-colors',
                activeTab === 'reports'
                  ? 'bg-primary-dark text-white'
                  : 'text-neutral-dark/70 hover:text-neutral-dark',
              )}
            >
              Riwayat Laporan ({userReports.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'transactions'}
              onClick={() => setActiveTab('transactions')}
              className={cn(
                'min-h-[34px] whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-colors',
                activeTab === 'transactions'
                  ? 'bg-primary-dark text-white'
                  : 'text-neutral-dark/70 hover:text-neutral-dark',
              )}
            >
              Transaksi Poin ({pointTransactions.length})
            </button>
          </div>
        </CardHeader>

        <CardContent>
          {activeTab === 'reports' ? (
            userReports.length === 0 ? (
              <p className="py-8 text-center text-xs text-neutral-dark/60">
                Belum ada riwayat laporan untuk pengguna ini.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-background/80 text-xs font-semibold text-neutral-dark/70">
                      <th className="whitespace-nowrap px-4 py-3">
                        ID Laporan
                      </th>
                      <th className="px-4 py-3">Judul Laporan</th>
                      <th className="whitespace-nowrap px-4 py-3">Kategori</th>
                      <th className="whitespace-nowrap px-4 py-3">Tanggal</th>
                      <th className="whitespace-nowrap px-4 py-3">Status</th>
                      <th className="whitespace-nowrap px-4 py-3">
                        Prioritas Kagud
                      </th>
                      <th className="whitespace-nowrap px-4 py-3 text-right">
                        Poin Diperoleh
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {userReports.map((item) => {
                      const statusInfo = STATUS_META[item.status];
                      const priorityInfo = item.verifiedPriority
                        ? PRIORITY_META[item.verifiedPriority]
                        : null;

                      return (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-background/80"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-primary-dark">
                            {item.id}
                          </td>
                          <td className="max-w-xs px-4 py-3.5 text-sm font-medium text-neutral-dark">
                            {item.title}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-neutral-dark/80">
                            {item.category}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-neutral-dark/70">
                            {format(new Date(item.createdAt), 'dd MMM yyyy', {
                              locale: idLocale,
                            })}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <Badge variant={statusInfo.badgeVariant}>
                              {statusInfo.label}
                            </Badge>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            {priorityInfo ? (
                              <Badge
                                variant={priorityInfo.badgeVariant}
                                dotClass={priorityInfo.dotClass}
                              >
                                {priorityInfo.label}
                              </Badge>
                            ) : (
                              <span className="text-xs text-neutral-dark/50">
                                Belum ditetapkan
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs font-bold tabular-nums">
                            {item.pointsEarned > 0 ? (
                              <span className="text-primary-dark">
                                +{item.pointsEarned}
                              </span>
                            ) : (
                              <span className="text-neutral-dark/45">0</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : pointTransactions.length === 0 ? (
            <p className="py-8 text-center text-xs text-neutral-dark/60">
              Belum ada transaksi poin untuk pengguna ini.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {pointTransactions.map((trx) => (
                <div
                  key={trx.id}
                  className="flex flex-col justify-between gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary-dark">
                      <Coins className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-neutral-dark">
                        {trx.description}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-dark/60">
                        <span className="font-mono font-semibold tabular-nums text-primary-dark">
                          {trx.id}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">
                          {trx.reportId}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{trx.category}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums">
                          {format(
                            new Date(trx.createdAt),
                            'd MMM yyyy, HH:mm',
                            { locale: idLocale },
                          )}
                        </span>
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-primary-dark">
                    +{trx.points} poin
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
