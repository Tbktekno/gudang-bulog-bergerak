import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { Award, RotateCcw, Search, Sparkles } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RewardCatalog } from '@/components/contributions/RewardCatalog';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import {
  MOCK_CONTRIBUTOR_PROFILES,
  MOCK_REWARDS,
  MOCK_REWARD_RECIPIENTS,
  REWARD_STATUS_META,
} from '@/data/mockContributions';

export function RewardsPage() {
  const [search, setSearch] = useState('');
  const [rewardFilter, setRewardFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const recipientsSectionRef = useRef<HTMLDivElement>(null);

  const contributorMap = useMemo(
    () => new Map(MOCK_CONTRIBUTOR_PROFILES.map((c) => [c.id, c])),
    [],
  );
  const rewardMap = useMemo(
    () => new Map(MOCK_REWARDS.map((r) => [r.id, r])),
    [],
  );

  const enrichedRecipients = useMemo(() => {
    return MOCK_REWARD_RECIPIENTS.map((item) => ({
      ...item,
      contributor: contributorMap.get(item.userId),
      reward: rewardMap.get(item.rewardId),
    }));
  }, [contributorMap, rewardMap]);

  const filteredRecipients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedRecipients.filter((item) => {
      if (rewardFilter && item.rewardId !== rewardFilter) {
        return false;
      }
      if (statusFilter && item.status !== statusFilter) {
        return false;
      }
      if (q) {
        const nameMatch = item.contributor?.name.toLowerCase().includes(q);
        const rewardMatch = item.reward?.name.toLowerCase().includes(q);
        const periodMatch = item.period.toLowerCase().includes(q);
        if (!nameMatch && !rewardMatch && !periodMatch) {
          return false;
        }
      }
      return true;
    });
  }, [enrichedRecipients, search, rewardFilter, statusFilter]);

  const latestRewards = useMemo(() => {
    return enrichedRecipients
      .filter((item) => item.status === 'awarded')
      .sort(
        (a, b) =>
          new Date(b.awardedAt).getTime() - new Date(a.awardedAt).getTime(),
      )
      .slice(0, 4);
  }, [enrichedRecipients]);

  const handleFilterByRewardId = (rewardId: string) => {
    setRewardFilter(rewardId);
    recipientsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearch('');
    setRewardFilter('');
    setStatusFilter('');
  };

  const hasActiveFilters = Boolean(search || rewardFilter || statusFilter);

  return (
    <div className="space-y-8">
      {/* Page Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-primary-dark">
            Program Apresiasi Kontributor · Data Simulasi
          </p>
          <h2 className="font-display text-xl font-bold tracking-tight text-neutral-dark sm:text-2xl">
            Reward &amp; Apresiasi
          </h2>
          <p className="text-sm text-neutral-dark/70">
            Penghargaan bagi kontributor yang memberikan dampak positif bagi
            lingkungan gudang.
          </p>
        </div>

        <Link to="/leaderboard" className="shrink-0">
          <Button variant="outline">Lihat Peringkat Leaderboard</Button>
        </Link>
      </section>

      {/* A. Reward Catalog */}
      <RewardCatalog
        rewards={MOCK_REWARDS}
        onFilterByRewardId={handleFilterByRewardId}
      />

      {/* B. Penerima Reward & C. Reward Terbaru */}
      <div
        ref={recipientsSectionRef}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
      >
        <div className="lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <CardTitle>Daftar Penerima Reward</CardTitle>
                <CardDescription>
                  Rekap penerima penghargaan yang telah ditetapkan maupun dalam
                  tahap penilaian Kepala Gudang.
                </CardDescription>
              </div>
              <span className="font-mono text-xs tabular-nums text-neutral-dark/65">
                {filteredRecipients.length} entri
              </span>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label htmlFor="recipient-search" className="sr-only">
                    Cari nama penerima atau periode reward
                  </label>
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-3.5 h-4 w-4 text-neutral-dark/45"
                      aria-hidden="true"
                    />
                    <input
                      id="recipient-search"
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Cari penerima atau periode..."
                      className="min-h-[42px] w-full rounded-xl border border-border bg-surface py-2 pl-10 pr-3.5 text-sm text-neutral-dark placeholder:text-neutral-dark/45 focus:border-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <Select
                    id="recipient-reward-filter"
                    aria-label="Filter jenis reward"
                    value={rewardFilter}
                    onChange={(event) => setRewardFilter(event.target.value)}
                    placeholder="Semua Reward"
                    options={MOCK_REWARDS.map((r) => ({
                      value: r.id,
                      label: r.name,
                    }))}
                  />
                </div>

                <div className="sm:col-span-3">
                  <Select
                    id="recipient-status-filter"
                    aria-label="Filter status reward"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    placeholder="Semua Status"
                    options={[
                      { value: 'awarded', label: 'Telah Diberikan' },
                      { value: 'under_review', label: 'Dalam Penilaian' },
                      { value: 'available', label: 'Tersedia' },
                    ]}
                  />
                </div>
              </div>

              {hasActiveFilters ? (
                <div className="flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleResetFilters}
                    leftIcon={
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                  >
                    Reset Filter
                  </Button>
                </div>
              ) : null}

              {filteredRecipients.length === 0 ? (
                <p className="py-10 text-center text-xs text-neutral-dark/60">
                  Tidak ada penerima reward yang sesuai dengan filter.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-background/80 text-xs font-semibold text-neutral-dark/70">
                        <th className="whitespace-nowrap px-4 py-3">
                          Nama Penerima
                        </th>
                        <th className="px-4 py-3">Reward</th>
                        <th className="whitespace-nowrap px-4 py-3">Periode</th>
                        <th className="whitespace-nowrap px-4 py-3 text-right">
                          Total Poin
                        </th>
                        <th className="whitespace-nowrap px-4 py-3">
                          Tanggal Pemberian
                        </th>
                        <th className="whitespace-nowrap px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredRecipients.map((item) => {
                        const statusMeta = REWARD_STATUS_META[item.status];
                        return (
                          <tr
                            key={item.id}
                            className="transition-colors hover:bg-background/80"
                          >
                            <td className="whitespace-nowrap px-4 py-3.5">
                              {item.contributor ? (
                                <Link
                                  to={`/contributors/${item.contributor.id}`}
                                  className="font-semibold text-neutral-dark hover:text-primary-dark hover:underline"
                                >
                                  {item.contributor.name}
                                </Link>
                              ) : (
                                <span>{item.userId}</span>
                              )}
                              {item.contributor ? (
                                <span className="block text-[11px] text-neutral-dark/60">
                                  {item.contributor.warehouse}
                                </span>
                              ) : null}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-neutral-dark">
                              {item.reward?.name ?? item.rewardId}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-xs text-neutral-dark/75">
                              {item.period}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs font-bold tabular-nums text-primary-dark">
                              {item.totalPoints}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-neutral-dark/70">
                              {format(new Date(item.awardedAt), 'dd MMM yyyy', {
                                locale: idLocale,
                              })}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5">
                              <Badge variant={statusMeta.badgeVariant}>
                                {statusMeta.label}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* C. Reward Terbaru */}
        <div className="lg:col-span-4">
          <Card>
            <CardHeader className="flex items-center gap-2">
              <Sparkles
                className="h-4 w-4 text-primary-dark"
                aria-hidden="true"
              />
              <div>
                <CardTitle>Reward Terbaru</CardTitle>
                <CardDescription>
                  Aktivitas apresiasi terakhir yang diberikan.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {latestRewards.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary-dark">
                      <Award className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-dark">
                        {item.contributor ? (
                          <Link
                            to={`/contributors/${item.contributor.id}`}
                            className="hover:text-primary-dark hover:underline"
                          >
                            {item.contributor.name}
                          </Link>
                        ) : (
                          item.userId
                        )}{' '}
                        <span className="font-normal text-neutral-dark/70">
                          menerima
                        </span>{' '}
                        {item.reward?.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-dark/60">
                        <span>{item.period}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-primary-dark">
                          {item.totalPoints} poin
                        </span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums">
                          {format(new Date(item.awardedAt), 'd MMM yyyy', {
                            locale: idLocale,
                          })}
                        </span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
