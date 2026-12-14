import type { ImpactLevel, PriorityLevel, ReportStatus } from '@/types/report';

export type UserRole = 'employee' | 'outsourcing';

export type RewardStatus = 'available' | 'under_review' | 'awarded';

export type LeaderboardPeriod = 'monthly' | 'semester' | 'yearly' | 'all_time';

export interface ContributorProfile {
  id: string;
  name: string;
  avatar?: string;
  avatarInitials: string;
  role: UserRole;
  position: string;
  warehouse: string;
  joinedAt: string;
  previousRank?: number;
}

export interface Contributor extends ContributorProfile {
  totalPoints: number;
  totalReports: number;
  approvedReports: number;
  rejectedReports: number;
  followedUpReports: number;
  rank: number;
  rankDelta: number;
  appreciationStatus: string;
}

export interface PointTransaction {
  id: string;
  userId: string;
  reportId: string;
  reportTitle: string;
  category: string;
  points: number;
  description: string;
  createdAt: string;
}

export interface ContributorReportHistoryItem {
  id: string;
  userId: string;
  title: string;
  category: string;
  createdAt: string;
  status: ReportStatus;
  verifiedPriority?: PriorityLevel;
  impact?: ImpactLevel;
  pointsEarned: number;
}

/** Katalog program apresiasi; status penerima dihitung dari laporan aktual. */
export interface RewardProgram {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  criteria: string;
  period: string;
  periodKey: LeaderboardPeriod;
}

export interface RewardRecipient {
  id: string;
  userId: string;
  rewardId: string;
  period: string;
  totalPoints: number;
  awardedAt: string;
  status: RewardStatus;
}

export interface MonthlyEvaluationPoint {
  month: string;
  points: number;
  approvedReports: number;
  rejectedReports: number;
  employeeReports: number;
  outsourcingReports: number;
}

export interface CategoryDistributionPoint {
  category: string;
  totalReports: number;
  totalPoints: number;
}
