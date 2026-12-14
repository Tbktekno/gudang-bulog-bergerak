import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { LEADERBOARD_PERIOD_META, REWARD_PROGRAM } from '@/data/contributions';
import type {
  CategoryDistributionPoint,
  Contributor,
  ContributorProfile,
  ContributorReportHistoryItem,
  LeaderboardPeriod,
  MonthlyEvaluationPoint,
  PointTransaction,
  RewardRecipient,
} from '@/types/contribution';
import type { Report, ReportStatus } from '@/types/report';

function isPointEligibleStatus(status: ReportStatus): boolean {
  return (
    status === 'approved' || status === 'in_progress' || status === 'completed'
  );
}

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'PG';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function normalizeReporterName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * ID kontributor diturunkan secara deterministik dari nama pelapor sehingga
 * tautan detail tetap stabil meskipun data Firestore dimuat ulang.
 */
export function buildContributorId(name: string): string {
  const normalized = normalizeReporterName(name);
  let hash = 0;
  for (let index = 0; index < normalized.length; index += 1) {
    hash = (hash * 31 + normalized.charCodeAt(index)) >>> 0;
  }
  const slug =
    normalized
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24) || 'kontributor';
  return `USR-${slug}-${hash.toString(36).slice(0, 4)}`;
}

/**
 * Membentuk profil kontributor langsung dari laporan Firestore. Tidak ada
 * profil simulasi: setiap nama pelapor yang pernah mengirim laporan menjadi
 * satu kontributor nyata.
 */
export function buildContributorProfiles(
  reports: Report[],
): ContributorProfile[] {
  const grouped = new Map<string, Report[]>();

  for (const report of reports) {
    if (!report.reporterName?.trim()) {
      continue;
    }
    const key = normalizeReporterName(report.reporterName);
    const bucket = grouped.get(key) ?? [];
    bucket.push(report);
    grouped.set(key, bucket);
  }

  return Array.from(grouped.entries())
    .map(([key, reporterReports]) => {
      const ordered = [...reporterReports].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
      const firstReport = ordered[0];
      const latestReport = ordered[ordered.length - 1];

      return {
        id: buildContributorId(key),
        name: latestReport.reporterName.trim(),
        avatarInitials: computeInitials(latestReport.reporterName),
        role: 'employee' as const,
        position: latestReport.reporterRole?.trim() || 'Petugas Pelapor',
        warehouse: latestReport.warehouse?.trim() || 'Gudang Konawe',
        joinedAt: firstReport.createdAt,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));
}

export function findContributorProfile(
  reports: Report[],
  contributorId: string,
): ContributorProfile | undefined {
  return buildContributorProfiles(reports).find(
    (profile) => profile.id === contributorId,
  );
}

/**
 * Mengubah seluruh laporan aktif menjadi riwayat kontributor. Laporan yang
 * belum disetujui tetap tampil di riwayat, tetapi belum menghasilkan poin.
 */
export function mergeAllContributorReports(
  activeReports: Report[],
): ContributorReportHistoryItem[] {
  return activeReports
    .filter((report) => Boolean(report.reporterName?.trim()))
    .map((report) => {
      const eligible = isPointEligibleStatus(report.status);
      return {
        id: report.id,
        userId: buildContributorId(report.reporterName),
        title: report.title,
        category: report.category,
        createdAt: report.createdAt,
        status: report.status,
        verifiedPriority: report.verifiedPriority ?? report.submittedPriority,
        impact: report.impact,
        pointsEarned: eligible ? Math.max(0, report.points ?? 0) : 0,
      };
    });
}

export function filterReportsByPeriod(
  items: ContributorReportHistoryItem[],
  period: LeaderboardPeriod,
): ContributorReportHistoryItem[] {
  if (period === 'all_time') {
    return items;
  }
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
      id: `TRX-${item.id.replace('LPR-', '')}`,
      userId: item.userId,
      reportId: item.id,
      reportTitle: item.title,
      category: item.category,
      points: item.pointsEarned,
      description: `Poin kontribusi laporan disetujui: ${item.title}`,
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
  const profiles = buildContributorProfiles(activeReports);
  const periodReports = filterReportsByPeriod(
    mergeAllContributorReports(activeReports),
    period,
  );

  const computed = profiles.map((profile) => {
    const userReports = periodReports.filter(
      (report) => report.userId === profile.id,
    );
    const approvedList = userReports.filter((report) =>
      isPointEligibleStatus(report.status),
    );
    const rejectedCount = userReports.filter(
      (report) => report.status === 'rejected',
    ).length;
    const followedUpCount = userReports.filter(
      (report) =>
        report.status === 'in_progress' || report.status === 'completed',
    ).length;
    const totalPoints = approvedList.reduce(
      (sum, report) => sum + report.pointsEarned,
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
    } else if (contributor.totalPoints >= 40) {
      appreciationStatus = 'Memenuhi Kriteria Reward';
    } else if (contributor.totalPoints >= 25) {
      appreciationStatus = 'Kandidat Apresiasi';
    } else if (contributor.totalReports === 0) {
      appreciationStatus = 'Belum Ada Laporan';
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
  const periodReports = filterReportsByPeriod(
    mergeAllContributorReports(activeReports),
    period,
  );
  const roleByUserId = new Map(
    buildContributorProfiles(activeReports).map((profile) => [
      profile.id,
      profile.role,
    ]),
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
    const date = new Date(item.createdAt);
    const key = format(date, 'yyyy-MM');
    const label = format(date, 'MMM yy', { locale: idLocale });
    const existing = buckets.get(key) ?? {
      sortKey: new Date(date.getFullYear(), date.getMonth(), 1).getTime(),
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
  const periodReports = filterReportsByPeriod(
    mergeAllContributorReports(activeReports),
    period,
  ).filter((report) => isPointEligibleStatus(report.status));

  const byCategory = new Map<
    string,
    { totalReports: number; totalPoints: number }
  >();

  for (const item of periodReports) {
    const current = byCategory.get(item.category) ?? {
      totalReports: 0,
      totalPoints: 0,
    };
    current.totalReports += 1;
    current.totalPoints += item.pointsEarned;
    byCategory.set(item.category, current);
  }

  return Array.from(byCategory.entries())
    .map(([category, stats]) => ({
      category,
      totalReports: stats.totalReports,
      totalPoints: stats.totalPoints,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints);
}

/**
 * Menghitung kandidat penerima reward dari laporan yang benar-benar telah
 * disetujui. Tidak ada penerima fiktif: status hanya diberikan bila kriteria
 * program terpenuhi berdasarkan data Firestore.
 */
export function buildRewardCandidates(
  activeReports: Report[],
): RewardRecipient[] {
  if (activeReports.length === 0) {
    return [];
  }

  const boards = new Map<LeaderboardPeriod, Contributor[]>();
  for (const reward of REWARD_PROGRAM) {
    if (!boards.has(reward.periodKey)) {
      boards.set(
        reward.periodKey,
        computeLeaderboard(activeReports, reward.periodKey),
      );
    }
  }

  const history = mergeAllContributorReports(activeReports);
  const recipients: RewardRecipient[] = [];
  const seen = new Set<string>();

  for (const reward of REWARD_PROGRAM) {
    const board = boards.get(reward.periodKey) ?? [];
    const periodHistory = filterReportsByPeriod(history, reward.periodKey);

    for (const contributor of board) {
      const eligibleReports = periodHistory.filter(
        (item) =>
          item.userId === contributor.id && isPointEligibleStatus(item.status),
      );
      if (eligibleReports.length === 0) {
        continue;
      }

      const latestEligible = [...eligibleReports].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )[0];

      let qualifies: boolean;
      switch (reward.id) {
        case 'RWD-001':
          qualifies =
            contributor.rank <= 3 &&
            contributor.approvedReports >= 2 &&
            contributor.totalPoints > 0;
          break;
        case 'RWD-002': {
          const reviewed =
            contributor.approvedReports + contributor.rejectedReports;
          qualifies =
            reviewed >= 2 &&
            contributor.approvedReports > 0 &&
            contributor.approvedReports / reviewed >= 0.9;
          break;
        }
        case 'RWD-003':
          qualifies = contributor.totalPoints >= 40;
          break;
        case 'RWD-004':
          qualifies = eligibleReports.some(
            (item) =>
              item.impact === 'large' || item.category === 'Keselamatan Kerja',
          );
          break;
        case 'RWD-005':
          qualifies = contributor.rank === 1 && contributor.totalPoints > 0;
          break;
        default:
          qualifies = false;
      }

      if (!qualifies) {
        continue;
      }

      const recipientId = `RCP-${reward.id}-${contributor.id}`;
      if (seen.has(recipientId)) {
        continue;
      }
      seen.add(recipientId);

      recipients.push({
        id: recipientId,
        userId: contributor.id,
        rewardId: reward.id,
        period: reward.period,
        totalPoints: contributor.totalPoints,
        awardedAt: latestEligible.createdAt,
        status: 'awarded',
      });
    }
  }

  return recipients.sort(
    (a, b) => new Date(b.awardedAt).getTime() - new Date(a.awardedAt).getTime(),
  );
}
