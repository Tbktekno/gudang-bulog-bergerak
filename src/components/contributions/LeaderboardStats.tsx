import { Award, CheckCircle2, Coins, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface LeaderboardStatsProps {
  totalContributors: number;
  totalPointsDistributed: number;
  totalApprovedReports: number;
  totalRewardsAwarded: number;
  activePeriodLabel: string;
}

export function LeaderboardStats({
  totalContributors,
  totalPointsDistributed,
  totalApprovedReports,
  totalRewardsAwarded,
  activePeriodLabel,
}: LeaderboardStatsProps) {
  const cards = [
    {
      label: 'Total Kontributor',
      value: totalContributors,
      icon: Users,
      caption: 'Pelapor aktif terdaftar',
      indicator: activePeriodLabel,
      iconBg: 'bg-primary-dark/10 text-primary-dark',
    },
    {
      label: 'Total Poin Dibagikan',
      value: totalPointsDistributed,
      icon: Coins,
      caption: 'Akumulasi poin laporan disetujui',
      indicator: 'Laporan ditolak = 0 poin',
      iconBg: 'bg-amber-100 text-amber-800',
    },
    {
      label: 'Laporan Disetujui',
      value: totalApprovedReports,
      icon: CheckCircle2,
      caption: 'Telah terverifikasi Kepala Gudang',
      indicator: 'Basis perhitungan peringkat',
      iconBg: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'Reward Telah Diberikan',
      value: totalRewardsAwarded,
      icon: Award,
      caption: 'Apresiasi resmi yang diserahkan',
      indicator: 'Berdasarkan peringkat & dampak',
      iconBg: 'bg-sky-100 text-sky-800',
    },
  ];

  return (
    <section
      aria-label="Statistik Kontribusi Leaderboard"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardContent className="flex flex-col justify-between gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-neutral-dark/65">
                    {item.label}
                  </p>
                  <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums tracking-tight text-neutral-dark">
                    {item.value}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    item.iconBg,
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>

              <div className="border-t border-border pt-3 text-xs">
                <p className="text-neutral-dark/70">{item.caption}</p>
                <p className="mt-0.5 font-medium text-primary-dark">
                  {item.indicator}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
