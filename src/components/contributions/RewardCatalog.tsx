import { Award, Calendar, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { RewardProgram } from '@/types/contribution';

interface RewardCatalogProps {
  rewards: RewardProgram[];
  onFilterByRewardId: (rewardId: string) => void;
}

export function RewardCatalog({
  rewards,
  onFilterByRewardId,
}: RewardCatalogProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedReward, setSelectedReward] = useState<RewardProgram | null>(
    null,
  );

  return (
    <section aria-labelledby="reward-catalog-title" className="space-y-4">
      <div>
        <h2
          id="reward-catalog-title"
          className="font-display text-lg font-bold tracking-tight text-neutral-dark"
        >
          Katalog Reward &amp; Apresiasi
        </h2>
        <p className="mt-0.5 text-xs text-neutral-dark/65">
          Penghargaan ditetapkan oleh Kepala Gudang berdasarkan peringkat dan
          kualitas kontribusi nyata, bukan penukaran poin otomatis.
        </p>
      </div>

      {rewards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-xs text-neutral-dark/65">
          Belum ada program reward yang dikonfigurasi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rewards.map((reward) => {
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
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-dark/60">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {reward.period}
                    </span>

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
                        Lihat Kandidat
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
                Filter Tabel Kandidat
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
              Kandidat penerima dihitung otomatis dari laporan Firestore yang
              telah disetujui Kepala Gudang dan diberi poin kontribusi.
            </p>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
