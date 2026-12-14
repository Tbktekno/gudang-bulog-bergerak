export type UrgencyLevel = 'Rendah' | 'Sedang' | 'Tinggi' | 'Darurat';

export type FieldActionStatus = 'resolved' | 'unresolved' | 'cannot_resolve';

export interface EvidencePhoto {
  id: string;
  name: string;
  /** Ukuran berkas setelah kompresi WebP (byte). */
  size: number;
  type: string;
  previewUrl: string;
  /** Dimensi hasil kompresi di browser. */
  width?: number;
  height?: number;
  /** Ukuran berkas asli sebelum kompresi (byte). */
  originalSize?: number;
  remoteUrl?: string;
  cloudinaryPublicId?: string;
}

export interface WarehouseReportFormValues {
  reporterName: string;
  unitLocation: string;
  urgency: UrgencyLevel;
  title: string;
  description: string;
  fieldAction: FieldActionStatus;
  evidencePhotos: EvidencePhoto[];
}

export interface SubmittedWarehouseReport extends WarehouseReportFormValues {
  id: string;
  ticketCode: string;
  submittedAt: string;
  syncedToBackend?: boolean;
  photoStorage?: 'cloudinary' | 'local-fallback';
}

export type PriorityLevel = 'low' | 'medium' | 'high' | 'emergency';

export type ReportStatus =
  'pending' | 'approved' | 'rejected' | 'in_progress' | 'completed';

export type ImpactLevel = 'small' | 'medium' | 'large';

export type FollowUpAction = 'none' | 'action_required' | 'briefing_needed';

export type VerificationDecision = 'approve' | 'reject';

export interface Report {
  id: string;
  ticketCode?: string;
  title: string;
  category: string;
  description: string;
  reporterName: string;
  reporterRole?: string;
  warehouse: string;
  location: string;
  createdAt: string;
  photoUrl?: string;
  evidenceUrls?: string[];
  submittedPriority: PriorityLevel;
  verifiedPriority?: PriorityLevel;
  status: ReportStatus;
  impact?: ImpactLevel;
  points?: number;
  fieldAction?: FieldActionStatus;
  fieldBonusPoints?: number;
  verificationNote?: string;
  followUpAction?: FollowUpAction;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface VerificationPayload {
  decision: VerificationDecision;
  verifiedPriority: PriorityLevel;
  impact: ImpactLevel;
  /** Poin dasar yang ditetapkan Kagud. */
  basePoints: number;
  /** Bonus tambahan yang diberikan Kagud (khusus temuan yang sudah diselesaikan). */
  bonusPoints: number;
  verificationNote: string;
  followUpAction: FollowUpAction;
}

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: 'Kepala Gudang';
  warehouse: string;
  avatarInitials: string;
}

export interface SimulatedNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  reportId?: string;
  priority?: PriorityLevel;
}
