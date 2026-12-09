import { Award, CheckCircle2, Medal, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Contributor } from '@/types/contribution';
import { cn } from '@/utils/cn';

interface LeaderboardPodiumProps {
  topThree: Contributor[];
}

export function LeaderboardPodium({ topThree }: LeaderboardPodiumProps) {
  if (topThree.length === 0) {
    return null;
  }

  // Susun urutan visual desktop: Juara 2 (kiri), Juara 1 (tengah menonjol), Juara 3 (kanan)
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  const orderedSlots = [
    second ? { contributor: second, slot: 2 as const } : null,
    first ? { contributor: first, slot: 1 as const } : null,
    third ? { contributor: third, slot: 3 as const } : null,
  ].filter(Boolean) as Array<{ contributor: Contributor; slot: 1 | 2 | 3 }>;

  const slotStyles: Record<
    1 | 2 | 3,
    {
      container: string;
      badgeBg: string;
      avatarBg: string;
      title: string;
      icon: typeof Trophy;
      orderClass: string;
    }
  > = {
    1: {
      container:
        'border-primary-dark/30 bg-surface shadow-sm ring-1 ring-primary-dark/15 lg:-mt-2',
      badgeBg: 'bg-primary-dark text-accent',
      avatarBg: 'bg-primary-dark text-accent',
      title: 'Juara 1',
      icon: Trophy,
      orderClass: 'order-1 lg:order-2',
    },
    2: {
      container: 'border-border bg-surface',
      badgeBg: 'bg-slate-100 text-slate-800 border border-slate-200',
      avatarBg: 'bg-slate-800 text-white',
      title: 'Juara 2',
      icon: Medal,
      orderClass: 'order-2 lg:order-1',
    },
    3: {
      container: 'border-border bg-surface',
      badgeBg: 'bg-amber-50 text-amber-900 border border-amber-200',
      avatarBg: 'bg-amber-800 text-white',
      title: 'Juara 3',
      icon: Award,
      orderClass: 'order-3 lg:order-3',
    },
  };

  return (
    <section aria-label="Podium Kontributor Top 3" className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-base font-semibold text-neutral-dark">
          Podium Kontributor Terbaik
        </h2>
        <p className="text-xs text-neutral-dark/60">
          Klik nama kontributor untuk melihat detail riwayat poin
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-end">
        {orderedSlots.map(({ contributor, slot }) => {
          const style = slotStyles[slot];
          const Icon = style.icon;

          return (
            <Link
              key={contributor.id}
              to={`/contributors/${contributor.id}`}
              className={cn(
                'group flex flex-col justify-between rounded-2xl border p-5 transition-all duration-150 hover:border-primary-dark/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark',
                style.container,
                style.orderClass,
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold',
                      style.badgeBg,
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{style.title}</span>
                  </span>

                  <span className="font-mono text-xs font-semibold tabular-nums text-neutral-dark/55">
                    Peringkat #{contributor.rank}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-3.5">
                  <div
                    aria-hidden="true"
                    className={cn(
                      'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold',
                      style.avatarBg,
                    )}
                  >
                    {contributor.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-base font-bold text-neutral-dark group-hover:text-primary-dark group-hover:underline">
                      {contributor.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-neutral-dark/65">
                      {contributor.warehouse}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
                <div>
                  <span className="block text-[11px] font-medium text-neutral-dark/60">
                    Total Poin
                  </span>
                  <span className="mt-0.5 block font-mono text-2xl font-bold tabular-nums text-primary-dark">
                    {contributor.totalPoints}
                  </span>
                </div>

                <div className="text-right">
                  <span className="block text-[11px] font-medium text-neutral-dark/60">
                    Laporan Disetujui
                  </span>
                  <span className="mt-1 inline-flex items-center justify-end gap-1 font-mono text-base font-semibold tabular-nums text-neutral-dark">
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-700"
                      aria-hidden="true"
                    />
                    {contributor.approvedReports}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
