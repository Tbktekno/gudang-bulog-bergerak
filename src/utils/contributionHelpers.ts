import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import {
  buildPointTransactionId,
  LEADERBOARD_PERIOD_META,
  mapPointTransactionDescription,
  MOCK_CONTRIBUTOR_PROFILES,
  MOCK_HISTORICAL_REPORTS,
  MOCK_REWARD_RECIPIENTS,
} from '@/data/mockContributions';
import type {
  CategoryDistributionPoint,
  Contributor,
  ContributorReportHistoryItem,
  LeaderboardPeriod,
  MonthlyEvaluationPoint,
  PointTransaction,
} from '@/types/contribution';
import type { Report, ReportStatus } from '@/types/report';

function isPointEligibleStatus(status: ReportStatus): boolean {
  return (
    status === 'approved' || status === 'in_progress' || status === 'completed'
  );
}

/**
 * Menggabungkan laporan historis simulasi dengan laporan aktif dari AppStateProvider
 * tanpa duplikasi ID laporan sehingga satu laporan tidak pernah memberi poin berulang kali.
 */
export function mergeAllContributorReports(
  activeReports: Report[],
): ContributorReportHistoryItem[] {
  const profileByName = new Map(
    MOCK_CONTRIBUTOR_PROFILES.map((profile) => [
      profile.name.toLowerCase(),
      profile.id,
    ]),
  );

  const byReportId = new Map<string, ContributorReportHistoryItem>();

  for (const item of MOCK_HISTORICAL_REPORTS) {
    byReportId.set(item.id, item);
  }

  for (const report of activeReports) {
    const userId = profileByName.get(report.reporterName.trim().toLowerCase());
    if (!userId) {
      continue;
    }

    const eligible = isPointEligibleStatus(report.status);
    byReportId.set(report.id, {
      id: report.id,
      userId,
      title: report.title,
      category: report.category,
      createdAt: report.createdAt,
      status: report.status,
      verifiedPriority: report.verifiedPriority ?? report.submittedPriority,
      pointsEarned: eligible ? (report.points ?? 0) : 0,
    });
  }

  return Array.from(byReportId.values());
}

export function filterReportsByPeriod(
  items: ContributorReportHistoryItem[],
  period: LeaderboardPeriod,
): ContributorReportHistoryItem[] {
  const startTime = new Date(
    LEADERBOARD_PERIOD_META[period].startDate,
  ).getTime();
  return items.filter(
    (item) => new Date(item.createdAt).getTime() >= startTime,
  );
}

export function buildPointTransactions(
  items: ContributorReportHistoryItem[],
): PointTransaction[] {
  return items
    .filter(
      (item) => isPointEligibleStatus(item.status) && item.pointsEarned > 0,
    )
    .map((item) => ({
      id: buildPointTransactionId(item.id),
      userId: item.userId,
      reportId: item.id,
      reportTitle: item.title,
      category: item.category,
      points: item.pointsEarned,
      description: mapPointTransactionDescription({
        title: item.title,
        status: item.status,
      }),
      createdAt: item.createdAt,
    }))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export function computeLeaderboard(
  activeReports: Report[],
  period: LeaderboardPeriod,
): Contributor[] {
  const allMerged = mergeAllContributorReports(activeReports);
  const periodReports = filterReportsByPeriod(allMerged, period);
  const awardedUserIds = new Set(
    MOCK_REWARD_RECIPIENTS.filter((r) => r.status === 'awarded').map(
      (r) => r.userId,
    ),
  );

  const computed = MOCK_CONTRIBUTOR_PROFILES.map((profile) => {
    const userReports = periodReports.filter((r) => r.userId === profile.id);
    const approvedList = userReports.filter((r) =>
      isPointEligibleStatus(r.status),
    );
    const rejectedCount = userReports.filter(
      (r) => r.status === 'rejected',
    ).length;
    const followedUpCount = userReports.filter(
      (r) => r.status === 'in_progress' || r.status === 'completed',
    ).length;
    const totalPoints = approvedList.reduce(
      (sum, r) => sum + r.pointsEarned,
      0,
    );

    return {
      ...profile,
      totalPoints,
      totalReports: userReports.length,
      approvedReports: approvedList.length,
      rejectedReports: rejectedCount,
      followedUpReports: followedUpCount,
      rank: 0,
      rankDelta: 0,
      appreciationStatus: '',
    };
  });

  computed.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints;
    }
    if (b.approvedReports !== a.approvedReports) {
      return b.approvedReports - a.approvedReports;
    }
    return a.name.localeCompare(b.name, 'id');
  });

  return computed.map((contributor, index) => {
    const rank = index + 1;
    const rankDelta =
      contributor.previousRank !== undefined
        ? contributor.previousRank - rank
        : 0;

    let appreciationStatus = 'Kontributor Aktif';
    if (rank <= 3 && contributor.totalPoints > 0) {
      appreciationStatus = 'Peringkat Top 3';
    } else if (awardedUserIds.has(contributor.id)) {
      appreciationStatus = 'Penerima Reward';
    } else if (contributor.totalPoints >= 25) {
      appreciationStatus = 'Kandidat Apresiasi';
    }

    return {
      ...contributor,
      rank,
      rankDelta,
      appreciationStatus,
    };
  });
}

export function buildMonthlyEvaluationSeries(
  activeReports: Report[],
  period: LeaderboardPeriod,
): MonthlyEvaluationPoint[] {
  const allMerged = mergeAllContributorReports(activeReports);
  const periodReports = filterReportsByPeriod(allMerged, period);
  const roleByUserId = new Map(
    MOCK_CONTRIBUTOR_PROFILES.map((p) => [p.id, p.role]),
  );

  const buckets = new Map<
    string,
    {
      sortKey: number;
      month: string;
      points: number;
      approvedReports: number;
      rejectedReports: number;
      employeeReports: number;
      outsourcingReports: number;
    }
  >();

  for (const item of periodReports) {
    const eligible = isPointEligibleStatus(item.status);
    const isRejected = item.status === 'rejected';
    if (!eligible && !isRejected) {
      continue;
    }
    const d = new Date(item.createdAt);
    const key = format(d, 'yyyy-MM');
    const label = format(d, 'MMM yy', { locale: idLocale });
    const existing = buckets.get(key) ?? {
      sortKey: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
      month: label,
      points: 0,
      approvedReports: 0,
      rejectedReports: 0,
      employeeReports: 0,
      outsourcingReports: 0,
    };

    if (eligible) {
      existing.points += item.pointsEarned;
      existing.approvedReports += 1;

      const role = roleByUserId.get(item.userId);
      if (role === 'employee') {
        existing.employeeReports += 1;
      } else if (role === 'outsourcing') {
        existing.outsourcingReports += 1;
      }
    } else if (isRejected) {
      existing.rejectedReports += 1;
    }

    buckets.set(key, existing);
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.sortKey - b.sortKey)
    .map(
      ({
        month,
        points,
        approvedReports,
        rejectedReports,
        employeeReports,
        outsourcingReports,
      }) => ({
        month,
        points,
        approvedReports,
        rejectedReports,
        employeeReports,
        outsourcingReports,
      }),
    );
}

export function buildCategoryDistributionSeries(
  activeReports: Report[],
  period: LeaderboardPeriod,
): CategoryDistributionPoint[] {
  const allMerged = mergeAllContributorReports(activeReports);
  const periodReports = filterReportsByPeriod(allMerged, period).filter((r) =>
    isPointEligibleStatus(r.status),
  );

  const byCategory = new Map<
    string,
    { totalReports: number; totalPoints: number }
  >();

  for (const item of periodReports) {
    const cur = byCategory.get(item.category) ?? {
      totalReports: 0,
      totalPoints: 0,
    };
    cur.totalReports += 1;
    cur.totalPoints += item.pointsEarned;
    byCategory.set(item.category, cur);
  }

  return Array.from(byCategory.entries())
    .map(([category, stats]) => ({
      category,
      totalReports: stats.totalReports,
      totalPoints: stats.totalPoints,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints);
}
