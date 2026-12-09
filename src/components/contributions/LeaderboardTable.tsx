import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Minus,
  Search,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Contributor } from '@/types/contribution';

interface LeaderboardTableProps {
  contributors: Contributor[];
  totalFilteredCount: number;
  search: string;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemsPerPage: number;
}

export function LeaderboardTable({
  contributors,
  totalFilteredCount,
  search,
  onSearchChange,
  onResetFilters,
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
}: LeaderboardTableProps) {
  const startItem =
    totalFilteredCount === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalFilteredCount);

  const renderRankDelta = (delta: number) => {
    if (delta > 0) {
      return (
        <span
          title={`Naik ${delta} peringkat`}
          className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums text-emerald-700"
        >
          <TrendingUp className="h-3 w-3" aria-hidden="true" />+{delta}
        </span>
      );
    }
    if (delta < 0) {
      return (
        <span
          title={`Turun ${Math.abs(delta)} peringkat`}
          className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums text-red-700"
        >
          <TrendingDown className="h-3 w-3" aria-hidden="true" />
          {delta}
        </span>
      );
    }
    return (
      <span
        title="Peringkat tetap"
        className="inline-flex items-center text-neutral-dark/40"
      >
        <Minus className="h-3 w-3" aria-hidden="true" />
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div>
        <label htmlFor="leaderboard-search" className="sr-only">
          Cari nama atau gudang kontributor
        </label>
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-neutral-dark/45"
            aria-hidden="true"
          />
          <input
            id="leaderboard-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari nama pelapor atau gudang kontributor..."
            className="min-h-[42px] w-full rounded-xl border border-border bg-surface py-2 pl-10 pr-3.5 text-sm text-neutral-dark placeholder:text-neutral-dark/45 focus:border-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {contributors.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background/60 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-neutral-dark/50">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 font-display text-sm font-semibold text-neutral-dark">
            Kontributor Tidak Ditemukan
          </h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-neutral-dark/65">
            Tidak ada pelapor yang cocok dengan kata kunci pencarian yang
            dimasukkan.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="mt-4"
          >
            Tampilkan Semua Kontributor
          </Button>
        </div>
      ) : (
        <>
          {/* Mobile List */}
          <div className="divide-y divide-border md:hidden">
            {contributors.map((item) => (
              <div
                key={item.id}
                className="space-y-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold tabular-nums text-primary-dark">
                      #{item.rank}
                    </span>
                    {renderRankDelta(item.rankDelta)}
                  </div>
                  <Badge
                    variant={
                      item.rank <= 3 && item.totalPoints > 0
                        ? 'primary'
                        : item.appreciationStatus === 'Penerima Reward'
                          ? 'success'
                          : 'neutral'
                    }
                  >
                    {item.appreciationStatus}
                  </Badge>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <Link
                    to={`/contributors/${item.id}`}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-dark/10 font-display text-xs font-bold text-primary-dark"
                    >
                      {item.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-dark">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-neutral-dark/65">
                        {item.warehouse}
                      </p>
                    </div>
                  </Link>

                  <div className="shrink-0 text-right">
                    <p className="font-mono text-base font-bold tabular-nums text-primary-dark">
                      {item.totalPoints} pts
                    </p>
                    <p className="font-mono text-[11px] tabular-nums text-neutral-dark/60">
                      {item.approvedReports} disetujui
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-background/80 text-xs font-semibold text-neutral-dark/70">
                  <th className="whitespace-nowrap px-4 py-3">Peringkat</th>
                  <th className="px-4 py-3">Pelapor</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    Laporan Disetujui
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    Total Poin
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">
                    Status Apresiasi
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    Detail
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {contributors.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-background/80"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold tabular-nums text-primary-dark">
                          #{item.rank}
                        </span>
                        {renderRankDelta(item.rankDelta)}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <Link
                        to={`/contributors/${item.id}`}
                        className="group flex items-center gap-3"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-dark/10 font-display text-xs font-bold text-primary-dark"
                        >
                          {item.avatarInitials}
                        </span>
                        <div className="min-w-0">
                          <span className="block truncate font-semibold text-neutral-dark group-hover:text-primary-dark group-hover:underline">
                            {item.name}
                          </span>
                          <span className="block truncate text-xs text-neutral-dark/55">
                            {item.warehouse}
                          </span>
                        </div>
                      </Link>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-neutral-dark">
                      {item.approvedReports}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-sm font-bold tabular-nums text-primary-dark">
                      {item.totalPoints}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <Badge
                        variant={
                          item.rank <= 3 && item.totalPoints > 0
                            ? 'primary'
                            : item.appreciationStatus === 'Penerima Reward'
                              ? 'success'
                              : 'neutral'
                        }
                      >
                        {item.appreciationStatus}
                      </Badge>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <Link
                        to={`/contributors/${item.id}`}
                        className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-primary-dark transition-colors hover:border-primary-dark/30 hover:bg-primary/10"
                      >
                        <span>Profil</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
            <p className="font-mono text-xs tabular-nums text-neutral-dark/65">
              Menampilkan {startItem}–{endItem} dari {totalFilteredCount}{' '}
              kontributor
            </p>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                leftIcon={
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                }
              >
                Sebelumnya
              </Button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => onPageChange(page)}
                      aria-current={page === currentPage ? 'page' : undefined}
                      className={
                        page === currentPage
                          ? 'flex h-9 w-9 items-center justify-center rounded-lg bg-primary-dark font-mono text-xs font-semibold tabular-nums text-white'
                          : 'flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface font-mono text-xs font-medium tabular-nums text-neutral-dark hover:bg-background'
                      }
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  onPageChange(Math.min(totalPages, currentPage + 1))
                }
                rightIcon={
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                }
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
