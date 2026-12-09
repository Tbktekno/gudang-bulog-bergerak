import { Award, Calendar, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { REWARD_STATUS_META } from '@/data/mockContributions';
import type { Reward, RewardStatus } from '@/types/contribution';
import { cn } from '@/utils/cn';

interface RewardCatalogProps {
  rewards: Reward[];
  onFilterByRewardId: (rewardId: string) => void;
}

export function RewardCatalog({
  rewards,
  onFilterByRewardId,
}: RewardCatalogProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | RewardStatus>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

  const visibleRewards =
    statusFilter === 'all'
      ? rewards
      : rewards.filter((item) => item.status === statusFilter);

  const filterTabs: Array<{ value: 'all' | RewardStatus; label: string }> = [
    { value: 'all', label: 'Semua' },
    { value: 'available', label: 'Tersedia' },
    { value: 'under_review', label: 'Dalam Penilaian' },
    { value: 'awarded', label: 'Telah Diberikan' },
  ];

  return (
    <section aria-labelledby="reward-catalog-title" className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2
            id="reward-catalog-title"
            className="font-display text-lg font-bold tracking-tight text-neutral-dark"
          >
            Katalog Reward &amp; Apresiasi
          </h2>
          <p className="mt-0.5 text-xs text-neutral-dark/65">
            Penghargaan ditetapkan oleh Kepala Gudang berdasarkan peringkat dan
            kualitas kontribusi, bukan penukaran poin otomatis.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter status katalog reward"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-surface p-1"
        >
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                'min-h-[34px] whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-colors',
                statusFilter === tab.value
                  ? 'bg-primary-dark text-white'
                  : 'text-neutral-dark/70 hover:text-neutral-dark',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visibleRewards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-xs text-neutral-dark/65">
          Tidak ada reward pada status yang dipilih.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleRewards.map((reward) => {
            const statusMeta = REWARD_STATUS_META[reward.status];
            const imageBroken = failedImages[reward.id];

            return (
              <article
                key={reward.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-primary-dark/30"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-border bg-background">
                  {reward.imageUrl && !imageBroken ? (
                    <img
                      src={reward.imageUrl}
                      alt={reward.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [reward.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/10 text-primary-dark">
                      <Award className="h-8 w-8" aria-hidden="true" />
                      <span className="text-xs font-medium">{reward.name}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-dark/60">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {reward.period}
                      </span>
                      <Badge variant={statusMeta.badgeVariant}>
                        {statusMeta.label}
                      </Badge>
                    </div>

                    <h3 className="font-display text-base font-bold text-neutral-dark">
                      {reward.name}
                    </h3>

                    <p className="text-xs leading-relaxed text-neutral-dark/75">
                      {reward.description}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-border pt-3.5">
                    <div className="text-xs">
                      <span className="font-semibold text-primary-dark">
                        Kriteria:{' '}
                      </span>
                      <span className="text-neutral-dark/75">
                        {reward.criteria}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setSelectedReward(reward)}
                      >
                        Detail Kriteria
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        onClick={() => onFilterByRewardId(reward.id)}
                      >
                        Lihat Penerima
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedReward)}
        onClose={() => setSelectedReward(null)}
        title={selectedReward?.name ?? 'Detail Reward'}
        description={
          selectedReward ? `Periode ${selectedReward.period}` : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedReward(null)}>
              Tutup
            </Button>
            {selectedReward ? (
              <Button
                variant="primary"
                onClick={() => {
                  const rewardId = selectedReward.id;
                  setSelectedReward(null);
                  onFilterByRewardId(rewardId);
                }}
              >
                Filter Tabel Penerima
              </Button>
            ) : null}
          </>
        }
      >
        {selectedReward ? (
          <div className="space-y-3 text-sm text-neutral-dark/85">
            <p className="leading-relaxed">{selectedReward.description}</p>
            <div className="rounded-xl border border-border bg-background/70 p-3.5 text-xs">
              <p className="inline-flex items-center gap-1.5 font-semibold text-primary-dark">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Syarat &amp; Kriteria Penerima</span>
              </p>
              <p className="mt-1 leading-relaxed text-neutral-dark/80">
                {selectedReward.criteria}
              </p>
            </div>
            <p className="text-xs text-neutral-dark/60">
              Catatan: Data reward dan penerima saat ini merupakan simulasi
              frontend untuk evaluasi tahap Phase 03.
            </p>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
