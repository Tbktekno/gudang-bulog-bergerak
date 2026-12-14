import type { PriorityLevel } from '@/types/report';

export const BASE_POINTS_BY_PRIORITY: Record<PriorityLevel, number> = {
  low: 10,
  medium: 15,
  high: 20,
  emergency: 30,
};

/**
 * Total poin kontribusi = poin dasar + bonus yang diberikan Kagud.
 * Nilai dibatasi 0–100 agar tetap sesuai aturan Firestore.
 */
export function getTotalContributionPoints(
  basePoints: number,
  bonusPoints = 0,
): number {
  const normalizedBase = Number.isFinite(basePoints)
    ? Math.max(0, basePoints)
    : 0;
  const normalizedBonus = Number.isFinite(bonusPoints)
    ? Math.max(0, bonusPoints)
    : 0;
  return Math.min(100, normalizedBase + normalizedBonus);
}
