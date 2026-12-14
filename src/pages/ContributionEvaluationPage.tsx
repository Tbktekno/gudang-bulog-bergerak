import { CalendarRange, TrendingUp, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { LEADERBOARD_PERIOD_META } from '@/data/contributions';
import { useAppState } from '@/hooks/useAppState';
import type { LeaderboardPeriod } from '@/types/contribution';
import { cn } from '@/utils/cn';
import {
  buildCategoryDistributionSeries,
  buildMonthlyEvaluationSeries,
  computeLeaderboard,
} from '@/utils/contributionHelpers';

const PERIOD_KEYS: LeaderboardPeriod[] = [
  'monthly',
  'semester',
  'yearly',
  'all_time',
];

export function ContributionEvaluationPage() {
  const { reports } = useAppState();
  const [period, setPeriod] = useState<LeaderboardPeriod>('yearly');

  const leaderboard = useMemo(
    () => computeLeaderboard(reports, period),
    [reports, period],
  );

  const monthlySeries = useMemo(
    () => buildMonthlyEvaluationSeries(reports, period),
    [reports, period],
  );

  const categorySeries = useMemo(
    () => buildCategoryDistributionSeries(reports, period),
    [reports, period],
  );

  const activeContributors = useMemo(
    () => leaderboard.filter((item) => item.totalReports > 0).slice(0, 5),
    [leaderboard],
  );

  const verificationSummary = useMemo(() => {
    const approvedReports = leaderboard.reduce(
      (sum, c) => sum + c.approvedReports,
      0,
    );
    const rejectedReports = leaderboard.reduce(
      (sum, c) => sum + c.rejectedReports,
      0,
    );
    const totalPoints = leaderboard.reduce((sum, c) => sum + c.totalPoints, 0);
    const totalReviewed = approvedReports + rejectedReports;
    const approvalRate =
      totalReviewed > 0
        ? Math.round((approvedReports / totalReviewed) * 100)
        : 0;
    return {
      approvedReports,
      rejectedReports,
      totalPoints,
      approvalRate,
    };
  }, [leaderboard]);

  const activePeriodMeta = LEADERBOARD_PERIOD_META[period];

  return (
    <div className="space-y-6">
      {/* Header & Period Control */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-6 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-primary-dark">
            <CalendarRange className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{activePeriodMeta.activeTitle}</span>
            <span aria-hidden="true" className="text-neutral-dark/35">
              ·
            </span>
            <span className="text-neutral-dark/65">Data Laporan Aktual</span>
          </div>
          <h2 className="font-display text-xl font-bold tracking-tight text-neutral-dark sm:text-2xl">
            Evaluasi Kontribusi Gudang
          </h2>
          <p className="text-sm text-neutral-dark/70">
            Analisis tren poin, persetujuan laporan, dan distribusi kategori
            untuk pengambilan keputusan Kepala Gudang.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter periode evaluasi kontribusi"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-background p-1"
        >
          {PERIOD_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPeriod(key)}
              className={cn(
                'min-h-[38px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors',
                period === key
                  ? 'bg-primary-dark text-white shadow-sm'
                  : 'text-neutral-dark/70 hover:text-neutral-dark',
              )}
            >
              {LEADERBOARD_PERIOD_META[key].label}
            </button>
          ))}
        </div>
      </section>

      {/* Highlight Summary + Active Contributors */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary-dark" aria-hidden="true" />
              <CardTitle>Kontributor Paling Aktif</CardTitle>
            </div>
            <CardDescription>
              Pengguna dengan kontribusi poin tertinggi pada{' '}
              {activePeriodMeta.activeTitle.toLowerCase()}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeContributors.length === 0 ? (
              <p className="py-6 text-center text-xs text-neutral-dark/60">
                Belum ada kontribusi pada periode ini.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {activeContributors.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="font-mono text-xs font-bold tabular-nums text-primary-dark">
                        #{item.rank}
                      </span>
                      <div className="min-w-0">
                        <Link
                          to={`/contributors/${item.id}`}
                          className="block truncate text-sm font-semibold text-neutral-dark hover:text-primary-dark hover:underline"
                        >
                          {item.name}
                        </Link>
                        <span className="block truncate text-xs text-neutral-dark/60">
                          {item.warehouse} · {item.approvedReports} disetujui
                        </span>
                      </div>
                    </div>
                    <Badge variant="primary" className="font-mono tabular-nums">
                      {item.totalPoints} pts
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp
                className="h-4 w-4 text-primary-dark"
                aria-hidden="true"
              />
              <CardTitle>Ringkasan Kualitas Laporan</CardTitle>
            </div>
            <CardDescription>
              Rekap persetujuan laporan dan total poin kontribusi pada{' '}
              {activePeriodMeta.activeTitle.toLowerCase()}.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/70 p-4">
              <p className="text-xs font-semibold text-primary-dark">
                Laporan Disetujui
              </p>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-neutral-dark">
                {verificationSummary.approvedReports}{' '}
                <span className="text-sm font-medium text-neutral-dark/60">
                  laporan
                </span>
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-neutral-dark/70">
                {verificationSummary.totalPoints} total poin disalurkan
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background/70 p-4">
              <p className="text-xs font-semibold text-neutral-dark">
                Tingkat Persetujuan
              </p>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-neutral-dark">
                {verificationSummary.approvalRate}%
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-neutral-dark/70">
                {verificationSummary.rejectedReports} laporan ditolak (0 poin)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4 Recharts Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Tren Poin Kontribusi per Bulan */}
        <Card>
          <CardHeader>
            <CardTitle>1. Tren Poin Kontribusi per Bulan</CardTitle>
            <CardDescription>
              Total poin kontribusi yang diberikan dari laporan yang disetujui.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlySeries}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: '#4B5563' }}
                  />
                  <YAxis tick={{ fontSize: 12, fill: '#4B5563' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="points"
                    name="Total Poin"
                    stroke="#1A4D2E"
                    strokeWidth={2.5}
                    fill="#9CCC65"
                    fillOpacity={0.28}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 2. Jumlah Laporan Disetujui per Bulan */}
        <Card>
          <CardHeader>
            <CardTitle>2. Jumlah Laporan Disetujui per Bulan</CardTitle>
            <CardDescription>
              Volume laporan terverifikasi yang masuk ke siklus tindak lanjut.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlySeries}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: '#4B5563' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#4B5563' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="approvedReports"
                    name="Laporan Disetujui"
                    fill="#1A4D2E"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 3. Distribusi Kontribusi Berdasarkan Kategori Laporan */}
        <Card>
          <CardHeader>
            <CardTitle>3. Distribusi Kontribusi Berdasarkan Kategori</CardTitle>
            <CardDescription>
              Perbandingan akumulasi poin berdasarkan jenis temuan di gudang.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categorySeries}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 12, fill: '#4B5563' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={135}
                    tick={{ fontSize: 11, fill: '#1F2937' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="totalPoints"
                    name="Total Poin"
                    fill="#9CCC65"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 4. Rasio Laporan Disetujui dan Ditolak per Bulan */}
        <Card>
          <CardHeader>
            <CardTitle>4. Laporan Disetujui &amp; Ditolak per Bulan</CardTitle>
            <CardDescription>
              Perbandingan jumlah laporan yang disetujui dan ditolak setiap
              bulan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlySeries}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: '#4B5563' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#4B5563' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="approvedReports"
                    name="Disetujui"
                    fill="#1A4D2E"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="rejectedReports"
                    name="Ditolak"
                    fill="#DC2626"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
