import { CalendarRange } from 'lucide-react';
import { useMemo, useState } from 'react';
import { LeaderboardPodium } from '@/components/contributions/LeaderboardPodium';
import { LeaderboardStats } from '@/components/contributions/LeaderboardStats';
import { LeaderboardTable } from '@/components/contributions/LeaderboardTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LEADERBOARD_PERIOD_META } from '@/data/contributions';
import { useAppState } from '@/hooks/useAppState';
import type { LeaderboardPeriod } from '@/types/contribution';
import { cn } from '@/utils/cn';
import {
  buildRewardCandidates,
  computeLeaderboard,
} from '@/utils/contributionHelpers';

const ITEMS_PER_PAGE = 6;
const PERIOD_KEYS: LeaderboardPeriod[] = [
  'monthly',
  'semester',
  'yearly',
  'all_time',
];

export function LeaderboardPage() {
  const { reports } = useAppState();
  const [period, setPeriod] = useState<LeaderboardPeriod>('monthly');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const rankedContributors = useMemo(
    () => computeLeaderboard(reports, period),
    [reports, period],
  );

  const rewardCandidates = useMemo(
    () => buildRewardCandidates(reports),
    [reports],
  );

  const stats = useMemo(() => {
    const totalPointsDistributed = rankedContributors.reduce(
      (sum, item) => sum + item.totalPoints,
      0,
    );
    const totalApprovedReports = rankedContributors.reduce(
      (sum, item) => sum + item.approvedReports,
      0,
    );
    const totalRewardsAwarded = new Set(
      rewardCandidates.map((recipient) => recipient.userId),
    ).size;

    return {
      totalContributors: rankedContributors.length,
      totalPointsDistributed,
      totalApprovedReports,
      totalRewardsAwarded,
    };
  }, [rankedContributors, rewardCandidates]);

  const topThree = useMemo(
    () => rankedContributors.slice(0, 3),
    [rankedContributors],
  );

  const filteredContributors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rankedContributors.filter((item) => {
      if (q) {
        const matched =
          item.name.toLowerCase().includes(q) ||
          item.warehouse.toLowerCase().includes(q);
        if (!matched) {
          return false;
        }
      }
      return true;
    });
  }, [rankedContributors, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredContributors.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedContributors = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredContributors.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredContributors, safePage]);

  const activePeriodMeta = LEADERBOARD_PERIOD_META[period];

  const handlePeriodChange = (nextPeriod: LeaderboardPeriod) => {
    setPeriod(nextPeriod);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header & Period Switcher */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-6 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-primary-dark">
            <CalendarRange className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{activePeriodMeta.activeTitle}</span>
            <span aria-hidden="true" className="text-neutral-dark/35">
              ·
            </span>
            <span className="text-neutral-dark/65">Data Laporan Aktual</span>
          </div>
          <h2 className="font-display text-xl font-bold tracking-tight text-neutral-dark sm:text-2xl">
            Leaderboard Kontributor
          </h2>
          <p className="text-sm text-neutral-dark/70">
            Apresiasi untuk setiap kontribusi nyata dalam menjaga dan
            meningkatkan kualitas lingkungan gudang.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter periode leaderboard"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-background p-1"
        >
          {PERIOD_KEYS.map((key) => {
            const isSelected = period === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePeriodChange(key)}
                className={cn(
                  'min-h-[38px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark',
                  isSelected
                    ? 'bg-primary-dark text-white shadow-sm'
                    : 'text-neutral-dark/70 hover:text-neutral-dark',
                )}
              >
                {LEADERBOARD_PERIOD_META[key].label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Statistik Ringkas */}
      <LeaderboardStats
        totalContributors={stats.totalContributors}
        totalPointsDistributed={stats.totalPointsDistributed}
        totalApprovedReports={stats.totalApprovedReports}
        totalRewardsAwarded={stats.totalRewardsAwarded}
        activePeriodLabel={activePeriodMeta.activeTitle}
      />

      {/* Podium Top 3 */}
      <LeaderboardPodium topThree={topThree} />

      {/* Daftar Leaderboard Lengkap */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Peringkat Kontributor</CardTitle>
          <p className="mt-0.5 text-xs text-neutral-dark/65">
            Diurutkan berdasarkan total poin tertinggi pada{' '}
            {activePeriodMeta.activeTitle.toLowerCase()}, lalu jumlah laporan
            disetujui.
          </p>
        </CardHeader>
        <CardContent>
          <LeaderboardTable
            contributors={paginatedContributors}
            totalFilteredCount={filteredContributors.length}
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            onResetFilters={() => {
              setSearch('');
              setCurrentPage(1);
            }}
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={ITEMS_PER_PAGE}
          />
        </CardContent>
      </Card>
    </div>
  );
}
