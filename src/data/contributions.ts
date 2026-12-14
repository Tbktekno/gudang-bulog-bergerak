import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import rewardCertificateBest from '@/assets/images/reward_certificate_best_1796826604424.jpg';
import rewardExemplaryTrophy from '@/assets/images/reward_exemplary_trophy_1796826603725.jpg';
import rewardMerchandisePack from '@/assets/images/reward_merchandise_pack_1796826603483.jpg';
import rewardMonthlyAppreciation from '@/assets/images/reward_monthly_appreciation_1796826605996.jpg';
import rewardSemesterExcellence from '@/assets/images/reward_semester_excellence_1796826605713.jpg';
import type {
  LeaderboardPeriod,
  RewardProgram,
  RewardStatus,
  UserRole,
} from '@/types/contribution';

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  employee: 'Pegawai',
  outsourcing: 'Outsourcing',
};

export const REWARD_STATUS_META: Record<
  RewardStatus,
  {
    label: string;
    badgeVariant: 'primary' | 'warning' | 'success';
  }
> = {
  available: {
    label: 'Belum Memenuhi',
    badgeVariant: 'primary',
  },
  under_review: {
    label: 'Dalam Penilaian',
    badgeVariant: 'warning',
  },
  awarded: {
    label: 'Memenuhi Kriteria',
    badgeVariant: 'success',
  },
};

const NOW = new Date();
const CURRENT_YEAR = NOW.getFullYear();
const CURRENT_MONTH_INDEX = NOW.getMonth();
const MONTH_START = new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX, 1);
const SEMESTER_INDEX = CURRENT_MONTH_INDEX < 6 ? 0 : 1;
const SEMESTER_START = new Date(CURRENT_YEAR, SEMESTER_INDEX * 6, 1);
const SEMESTER_END = new Date(CURRENT_YEAR, SEMESTER_INDEX * 6 + 6, 0);
const MONTH_LABEL = format(NOW, 'MMMM yyyy', { locale: idLocale });
const SEMESTER_LABEL = `Semester ${
  SEMESTER_INDEX === 0 ? 'I' : 'II'
} (${format(SEMESTER_START, 'MMM', { locale: idLocale })} – ${format(
  SEMESTER_END,
  'MMM yyyy',
  { locale: idLocale },
)})`;
const YEAR_LABEL = `Tahun ${CURRENT_YEAR}`;

export const LEADERBOARD_PERIOD_META: Record<
  LeaderboardPeriod,
  {
    label: string;
    activeTitle: string;
    startDate: string;
  }
> = {
  monthly: {
    label: 'Bulanan',
    activeTitle: `Periode ${MONTH_LABEL}`,
    startDate: MONTH_START.toISOString(),
  },
  semester: {
    label: 'Semesteran',
    activeTitle: `Periode ${SEMESTER_LABEL}`,
    startDate: SEMESTER_START.toISOString(),
  },
  yearly: {
    label: 'Tahunan',
    activeTitle: `Periode ${YEAR_LABEL}`,
    startDate: new Date(CURRENT_YEAR, 0, 1).toISOString(),
  },
  all_time: {
    label: 'Keseluruhan',
    activeTitle: 'Seluruh Periode',
    startDate: '1970-01-01T00:00:00.000Z',
  },
};

const PERIOD_LABELS: Record<LeaderboardPeriod, string> = {
  monthly: MONTH_LABEL,
  semester: SEMESTER_LABEL,
  yearly: YEAR_LABEL,
  all_time: 'Seluruh Periode',
};

/**
 * Katalog program apresiasi. Status penerima tidak disimpan di sini karena
 * dihitung langsung dari laporan Firestore yang telah disetujui Kagud.
 */
export const REWARD_PROGRAM: RewardProgram[] = [
  {
    id: 'RWD-001',
    name: 'Sertifikat Kontributor Terbaik',
    description:
      'Piagam penghargaan resmi dari Kepala Gudang atas ketepatan dan konsistensi pelaporan kondisi lapangan.',
    imageUrl: rewardCertificateBest,
    criteria:
      'Peringkat 1–3 bulanan dengan minimal 2 laporan disetujui pada bulan berjalan.',
    period: PERIOD_LABELS.monthly,
    periodKey: 'monthly',
  },
  {
    id: 'RWD-002',
    name: 'Penghargaan Pegawai Teladan',
    description:
      'Plakat apresiasi bagi pegawai tetap yang aktif menjaga standar K3, kebersihan, dan keandalan fasilitas gudang.',
    imageUrl: rewardExemplaryTrophy,
    criteria:
      'Tingkat persetujuan laporan ≥ 90% dengan minimal 2 laporan telah direview pada tahun berjalan.',
    period: PERIOD_LABELS.yearly,
    periodKey: 'yearly',
  },
  {
    id: 'RWD-003',
    name: 'Paket Merchandise',
    description:
      'Paket perlengkapan operasional lapangan (tumbler, tas kanvas, dan buku catatan gudang) bagi kontributor aktif.',
    imageUrl: rewardMerchandisePack,
    criteria:
      'Minimal 40 poin terverifikasi dari seluruh laporan yang disetujui.',
    period: PERIOD_LABELS.all_time,
    periodKey: 'all_time',
  },
  {
    id: 'RWD-004',
    name: 'Apresiasi Bulanan',
    description:
      'Penghargaan apresiasi kinerja bulanan bagi petugas maupun outsourcing dengan respon pelaporan paling berdampak.',
    imageUrl: rewardMonthlyAppreciation,
    criteria:
      'Memiliki laporan disetujui berdampak besar atau kategori Keselamatan Kerja pada bulan berjalan.',
    period: PERIOD_LABELS.monthly,
    periodKey: 'monthly',
  },
  {
    id: 'RWD-005',
    name: 'Penghargaan Kontribusi Terbaik Semesteran',
    description:
      'Trofi penghargaan utama tingkat gudang untuk kontributor dengan akumulasi poin dan dampak tertinggi selama 6 bulan.',
    imageUrl: rewardSemesterExcellence,
    criteria:
      'Peringkat 1 pada klasemen semester berjalan dengan minimal 1 laporan disetujui.',
    period: PERIOD_LABELS.semester,
    periodKey: 'semester',
  },
];
