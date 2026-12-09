import { ACTIVE_WAREHOUSE_NAME } from '@/data/mockReports';
import type {
  ContributorProfile,
  ContributorReportHistoryItem,
  LeaderboardPeriod,
  PointTransaction,
  Reward,
  RewardRecipient,
  RewardStatus,
  UserRole,
} from '@/types/contribution';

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
    activeTitle: 'Periode Desember 2026',
    startDate: '2026-12-01T00:00:00+08:00',
  },
  semester: {
    label: 'Semesteran',
    activeTitle: 'Periode Semester II (Jul – Des 2026)',
    startDate: '2026-07-01T00:00:00+08:00',
  },
  yearly: {
    label: 'Tahunan',
    activeTitle: 'Periode Tahun 2026',
    startDate: '2026-01-01T00:00:00+08:00',
  },
  all_time: {
    label: 'Keseluruhan',
    activeTitle: 'Periode Keseluruhan (2025 – 2026)',
    startDate: '2025-01-01T00:00:00+08:00',
  },
};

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
    label: 'Tersedia',
    badgeVariant: 'primary',
  },
  under_review: {
    label: 'Dalam Penilaian',
    badgeVariant: 'warning',
  },
  awarded: {
    label: 'Telah Diberikan',
    badgeVariant: 'success',
  },
};

export const MOCK_CONTRIBUTOR_PROFILES: ContributorProfile[] = [
  {
    id: 'USR-001',
    name: 'Siti',
    avatarInitials: 'ST',
    role: 'employee',
    position: 'Petugas K3 & Administrasi',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2024-03-12T08:00:00+08:00',
    previousRank: 2,
  },
  {
    id: 'USR-002',
    name: 'Dedi Kurniawan',
    avatarInitials: 'DK',
    role: 'outsourcing',
    position: 'Outsourcing Kebersihan',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2024-06-04T08:00:00+08:00',
    previousRank: 1,
  },
  {
    id: 'USR-003',
    name: 'Ahmad',
    avatarInitials: 'AH',
    role: 'employee',
    position: 'Petugas Gudang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2023-11-18T08:00:00+08:00',
    previousRank: 4,
  },
  {
    id: 'USR-004',
    name: 'Andi',
    avatarInitials: 'AN',
    role: 'employee',
    position: 'Operator Gudang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2024-01-22T08:00:00+08:00',
    previousRank: 3,
  },
  {
    id: 'USR-005',
    name: 'Wahyu Saputra',
    avatarInitials: 'WS',
    role: 'employee',
    position: 'Operator Gudang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2024-08-09T08:00:00+08:00',
    previousRank: 6,
  },
  {
    id: 'USR-006',
    name: 'Rina',
    avatarInitials: 'RN',
    role: 'employee',
    position: 'Petugas Operasional',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2024-02-15T08:00:00+08:00',
    previousRank: 5,
  },
  {
    id: 'USR-007',
    name: 'Budi',
    avatarInitials: 'BD',
    role: 'outsourcing',
    position: 'Outsourcing Kebersihan',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2025-01-10T08:00:00+08:00',
    previousRank: 8,
  },
  {
    id: 'USR-008',
    name: 'Fajar Pratama',
    avatarInitials: 'FP',
    role: 'outsourcing',
    position: 'Petugas Keamanan',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2024-09-01T08:00:00+08:00',
    previousRank: 7,
  },
  {
    id: 'USR-009',
    name: 'Hendra Wijaya',
    avatarInitials: 'HW',
    role: 'employee',
    position: 'Krani Timbang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2023-07-14T08:00:00+08:00',
    previousRank: 9,
  },
  {
    id: 'USR-010',
    name: 'Dewi Lestari',
    avatarInitials: 'DL',
    role: 'employee',
    position: 'Staf Administrasi Gudang',
    warehouse: 'Gudang Unaaha',
    joinedAt: '2025-03-03T08:00:00+08:00',
    previousRank: 11,
  },
  {
    id: 'USR-011',
    name: 'Agus Salim',
    avatarInitials: 'AS',
    role: 'outsourcing',
    position: 'Outsourcing Bongkar Muat',
    warehouse: 'Gudang Unaaha',
    joinedAt: '2025-04-19T08:00:00+08:00',
    previousRank: 10,
  },
  {
    id: 'USR-012',
    name: 'Taufik',
    avatarInitials: 'TF',
    role: 'outsourcing',
    position: 'Outsourcing Operasional',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    joinedAt: '2025-06-11T08:00:00+08:00',
    previousRank: 12,
  },
];

// Riwayat laporan historis (di luar LPR-001..LPR-010 yang dikelola langsung di AppStateProvider)
// agar total poin dan metrik periode konsisten secara matematis dengan transaksi poin.
export const MOCK_HISTORICAL_REPORTS: ContributorReportHistoryItem[] = [
  // Desember 2026
  {
    id: 'LPR-011',
    userId: 'USR-001',
    title: 'Pemeriksaan tekanan APAR Blok A–D mendekati batas servis',
    category: 'Keselamatan Kerja',
    createdAt: '2026-12-04T09:15:00+08:00',
    status: 'completed',
    verifiedPriority: 'high',
    pointsEarned: 30,
  },
  {
    id: 'LPR-012',
    userId: 'USR-001',
    title: 'Pemasangan ulang rambu jalur evakuasi pintu timur',
    category: 'Keselamatan Kerja',
    createdAt: '2026-12-02T14:10:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 25,
  },
  {
    id: 'LPR-013',
    userId: 'USR-002',
    title: 'Pembersihan lumut di area talang air sisi utara',
    category: 'Kebersihan',
    createdAt: '2026-12-03T08:30:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 25,
  },
  {
    id: 'LPR-014',
    userId: 'USR-003',
    title: 'Retakan kecil lantai akses forklift pintu utama',
    category: 'Kerusakan Fasilitas',
    createdAt: '2026-12-03T11:20:00+08:00',
    status: 'in_progress',
    verifiedPriority: 'high',
    pointsEarned: 25,
  },
  {
    id: 'LPR-015',
    userId: 'USR-004',
    title: 'Pelumasan engsel pintu darurat Blok D',
    category: 'Fasilitas',
    createdAt: '2026-12-01T15:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'low',
    pointsEarned: 15,
  },
  {
    id: 'LPR-016',
    userId: 'USR-005',
    title: 'Penggantian palet lapuk di zona karantina komoditas',
    category: 'Penataan Barang',
    createdAt: '2026-12-02T10:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 20,
  },
  {
    id: 'LPR-017',
    userId: 'USR-006',
    title: 'Pembaruan label blok penyimpanan komoditas beras',
    category: 'Penataan Barang',
    createdAt: '2026-12-01T09:40:00+08:00',
    status: 'completed',
    verifiedPriority: 'low',
    pointsEarned: 15,
  },
  {
    id: 'LPR-018',
    userId: 'USR-007',
    title: 'Pembersihan rumput liar sepanjang pagar keliling selatan',
    category: 'Lingkungan Gudang',
    createdAt: '2026-12-04T07:50:00+08:00',
    status: 'approved',
    verifiedPriority: 'low',
    pointsEarned: 20,
  },
  {
    id: 'LPR-019',
    userId: 'USR-008',
    title: 'Perbaikan kunci gembok gerbang keluar armada',
    category: 'Fasilitas',
    createdAt: '2026-12-02T16:40:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 15,
  },
  {
    id: 'LPR-020',
    userId: 'USR-009',
    title: 'Pengecekan kabel sensor timbangan lantai dermaga 1',
    category: 'Permasalahan Operasional',
    createdAt: '2026-12-03T13:15:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 20,
  },
  {
    id: 'LPR-021',
    userId: 'USR-010',
    title: 'Arsip berita acara serah terima barang bulan November rapi',
    category: 'Administrasi',
    createdAt: '2026-12-01T11:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'low',
    pointsEarned: 15,
  },
  {
    id: 'LPR-022',
    userId: 'USR-011',
    title: 'Penataan ulang tangga naik truk di area dermaga 2',
    category: 'Keselamatan Kerja',
    createdAt: '2026-12-04T10:30:00+08:00',
    status: 'approved',
    verifiedPriority: 'medium',
    pointsEarned: 15,
  },
  {
    id: 'LPR-023',
    userId: 'USR-012',
    title: 'Laporan tumpahan air bersih kecil di depan pos',
    category: 'Kebersihan',
    createdAt: '2026-12-02T12:10:00+08:00',
    status: 'rejected',
    pointsEarned: 0,
  },

  // Juli – November 2026 (Semester II)
  {
    id: 'LPR-024',
    userId: 'USR-001',
    title: 'Inspeksi rutin kotak P3K kantor operasional dan pos jaga',
    category: 'Keselamatan Kerja',
    createdAt: '2026-11-18T09:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 25,
  },
  {
    id: 'LPR-025',
    userId: 'USR-002',
    title: 'Sterilisasi area saluran pembuangan sisi barat gudang',
    category: 'Kebersihan',
    createdAt: '2026-11-12T08:15:00+08:00',
    status: 'completed',
    verifiedPriority: 'high',
    pointsEarned: 30,
  },
  {
    id: 'LPR-026',
    userId: 'USR-003',
    title: 'Penggantian kawat nyamuk ventilasi atap Blok A',
    category: 'Kerusakan Fasilitas',
    createdAt: '2026-10-24T10:45:00+08:00',
    status: 'completed',
    verifiedPriority: 'high',
    pointsEarned: 25,
  },
  {
    id: 'LPR-027',
    userId: 'USR-004',
    title: 'Perbaikan roda hand pallet unit 02 yang macet',
    category: 'Permasalahan Operasional',
    createdAt: '2026-10-15T14:20:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 20,
  },
  {
    id: 'LPR-028',
    userId: 'USR-005',
    title: 'Pemasangan pengaman sudut rak palet jalur forklift',
    category: 'Keselamatan Kerja',
    createdAt: '2026-09-28T11:30:00+08:00',
    status: 'completed',
    verifiedPriority: 'high',
    pointsEarned: 25,
  },
  {
    id: 'LPR-029',
    userId: 'USR-006',
    title: 'Penyesuaian jarak antar tumpukan sesuai standar sirkulasi udara',
    category: 'Penataan Barang',
    createdAt: '2026-09-14T09:10:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 20,
  },
  {
    id: 'LPR-030',
    userId: 'USR-007',
    title: 'Pengangkutan sisa debu penggilingan di area belakang',
    category: 'Kebersihan',
    createdAt: '2026-08-21T08:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'low',
    pointsEarned: 15,
  },
  {
    id: 'LPR-031',
    userId: 'USR-008',
    title: 'Perbaikan lampu sorot pos keamanan gerbang utama',
    category: 'Fasilitas',
    createdAt: '2026-08-05T19:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'high',
    pointsEarned: 25,
  },
  {
    id: 'LPR-032',
    userId: 'USR-009',
    title: 'Rekapitulasi kalibrasi berkala seluruh unit timbangan',
    category: 'Administrasi',
    createdAt: '2026-07-19T13:40:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 20,
  },
  {
    id: 'LPR-033',
    userId: 'USR-010',
    title: 'Penataan arsip kartu stok gudang per blok penyimpanan',
    category: 'Administrasi',
    createdAt: '2026-07-11T10:15:00+08:00',
    status: 'completed',
    verifiedPriority: 'low',
    pointsEarned: 15,
  },
  {
    id: 'LPR-034',
    userId: 'USR-011',
    title: 'Perapian terpal penutup area muat saat hujan sore',
    category: 'Permasalahan Operasional',
    createdAt: '2026-08-12T16:10:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 15,
  },

  // Januari – Juni 2026 (Semester I 2026)
  {
    id: 'LPR-035',
    userId: 'USR-001',
    title: 'Identifikasi kabel ekstensi tidak standar di ruang arsip',
    category: 'Keselamatan Kerja',
    createdAt: '2026-05-14T09:20:00+08:00',
    status: 'completed',
    verifiedPriority: 'emergency',
    pointsEarned: 35,
  },
  {
    id: 'LPR-036',
    userId: 'USR-002',
    title: 'Pembersihan berkala area fumigasi sebelum jadwal perlakuan',
    category: 'Kebersihan',
    createdAt: '2026-04-22T08:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 25,
  },
  {
    id: 'LPR-037',
    userId: 'USR-003',
    title: 'Perbaikan talang air bocor di atas pintu masuk Blok C',
    category: 'Kerusakan Fasilitas',
    createdAt: '2026-03-19T11:30:00+08:00',
    status: 'completed',
    verifiedPriority: 'high',
    pointsEarned: 25,
  },
  {
    id: 'LPR-038',
    userId: 'USR-004',
    title: 'Penggantian ban dalam troli angkut karung nomor 4',
    category: 'Permasalahan Operasional',
    createdAt: '2026-02-27T14:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 20,
  },
  {
    id: 'LPR-039',
    userId: 'USR-006',
    title: 'Pemisahan palet rusak di sisi luar gudang timur',
    category: 'Lingkungan Gudang',
    createdAt: '2026-01-25T10:10:00+08:00',
    status: 'completed',
    verifiedPriority: 'low',
    pointsEarned: 15,
  },

  // 2025 (Keseluruhan)
  {
    id: 'LPR-040',
    userId: 'USR-001',
    title: 'Audit jalur akses hydrant dan APAR akhir tahun 2025',
    category: 'Keselamatan Kerja',
    createdAt: '2025-11-20T09:00:00+08:00',
    status: 'completed',
    verifiedPriority: 'high',
    pointsEarned: 30,
  },
  {
    id: 'LPR-041',
    userId: 'USR-002',
    title: 'Normalisasi kebersihan parit keliling gudang musim hujan',
    category: 'Lingkungan Gudang',
    createdAt: '2025-10-14T08:30:00+08:00',
    status: 'completed',
    verifiedPriority: 'high',
    pointsEarned: 25,
  },
  {
    id: 'LPR-042',
    userId: 'USR-003',
    title: 'Perbaikan kunci selot pintu besi gudang samping',
    category: 'Kerusakan Fasilitas',
    createdAt: '2025-09-09T13:15:00+08:00',
    status: 'completed',
    verifiedPriority: 'medium',
    pointsEarned: 20,
  },
];

export const MOCK_REWARDS: Reward[] = [
  {
    id: 'RWD-001',
    name: 'Sertifikat Kontributor Terbaik',
    description:
      'Piagam penghargaan resmi dari Kepala Gudang atas ketepatan dan konsistensi pelaporan kondisi lapangan.',
    imageUrl: '/src/assets/images/reward_certificate_best_1796826604424.jpg',
    criteria:
      'Peringkat 1–3 pada periode bulanan dengan minimal 2 laporan disetujui.',
    period: 'Desember 2026',
    status: 'awarded',
  },
  {
    id: 'RWD-002',
    name: 'Penghargaan Pegawai Teladan',
    description:
      'Plakat apresiasi bagi pegawai tetap yang aktif menjaga standar K3, kebersihan, dan keandalan fasilitas gudang.',
    imageUrl: '/src/assets/images/reward_exemplary_trophy_1796826603725.jpg',
    criteria:
      'Pegawai dengan tingkat persetujuan laporan >= 90% selama satu periode.',
    period: 'Semester II 2026',
    status: 'under_review',
  },
  {
    id: 'RWD-003',
    name: 'Paket Merchandise',
    description:
      'Paket perlengkapan operasional lapangan (tumbler, tas kanvas, dan buku catatan gudang) bagi kontributor aktif.',
    imageUrl: '/src/assets/images/reward_merchandise_pack_1796826603483.jpg',
    criteria: 'Minimal 40 poin terverifikasi dari laporan berkualitas.',
    period: 'Desember 2026',
    status: 'available',
  },
  {
    id: 'RWD-004',
    name: 'Apresiasi Bulanan',
    description:
      'Penghargaan apresiasi kinerja bulanan bagi petugas maupun outsourcing dengan respon pelaporan paling berdampak.',
    imageUrl:
      '/src/assets/images/reward_monthly_appreciation_1796826605996.jpg',
    criteria:
      'Laporan dengan dampak besar atau deteksi dini potensi bahaya K3.',
    period: 'November 2026',
    status: 'awarded',
  },
  {
    id: 'RWD-005',
    name: 'Penghargaan Kontribusi Terbaik Semesteran',
    description:
      'Trofi penghargaan utama tingkat gudang untuk kontributor dengan akumulasi poin dan dampak tertinggi selama 6 bulan.',
    imageUrl: '/src/assets/images/reward_semester_excellence_1796826605713.jpg',
    criteria:
      'Peringkat tertinggi pada klasemen Semester II (Juli – Desember 2026).',
    period: 'Semester II 2026',
    status: 'under_review',
  },
];

export const MOCK_REWARD_RECIPIENTS: RewardRecipient[] = [
  {
    id: 'RCP-001',
    userId: 'USR-001',
    rewardId: 'RWD-001',
    period: 'Desember 2026',
    totalPoints: 55,
    awardedAt: '2026-12-08T10:00:00+08:00',
    status: 'awarded',
  },
  {
    id: 'RCP-002',
    userId: 'USR-002',
    rewardId: 'RWD-004',
    period: 'November 2026',
    totalPoints: 55,
    awardedAt: '2026-11-30T15:30:00+08:00',
    status: 'awarded',
  },
  {
    id: 'RCP-003',
    userId: 'USR-003',
    rewardId: 'RWD-003',
    period: 'November 2026',
    totalPoints: 50,
    awardedAt: '2026-11-30T15:30:00+08:00',
    status: 'awarded',
  },
  {
    id: 'RCP-004',
    userId: 'USR-001',
    rewardId: 'RWD-002',
    period: 'Semester II 2026',
    totalPoints: 80,
    awardedAt: '2026-12-09T09:00:00+08:00',
    status: 'under_review',
  },
  {
    id: 'RCP-005',
    userId: 'USR-002',
    rewardId: 'RWD-005',
    period: 'Semester II 2026',
    totalPoints: 75,
    awardedAt: '2026-12-09T09:00:00+08:00',
    status: 'under_review',
  },
  {
    id: 'RCP-006',
    userId: 'USR-004',
    rewardId: 'RWD-001',
    period: 'Oktober 2026',
    totalPoints: 35,
    awardedAt: '2026-10-31T14:00:00+08:00',
    status: 'awarded',
  },
];

export function mapPointTransactionDescription(item: {
  title: string;
  status: string;
}): string {
  if (item.status === 'completed') {
    return `Poin kontribusi laporan selesai: ${item.title}`;
  }
  if (item.status === 'in_progress') {
    return `Poin kontribusi laporan ditindaklanjuti: ${item.title}`;
  }
  return `Poin kontribusi laporan disetujui: ${item.title}`;
}

export function buildPointTransactionId(reportId: string): string {
  return `TRX-${reportId.replace('LPR-', '')}`;
}

export type InitialTransactions = PointTransaction[];
