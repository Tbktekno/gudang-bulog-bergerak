import type {
  FollowUpAction,
  ImpactLevel,
  PriorityLevel,
  Report,
  ReportStatus,
  SimulatedNotification,
} from '@/types/report';

export const ACTIVE_WAREHOUSE_NAME = 'Gudang Konawe';

export const LOGIN_WAREHOUSE_VISUAL =
  '/src/assets/images/login_warehouse_visual_1796825797809.jpg';

export const REPORT_CATEGORIES = [
  'Kerusakan Fasilitas',
  'Kebersihan',
  'Keselamatan Kerja',
  'Fasilitas',
  'Penataan Barang',
  'Permasalahan Operasional',
  'Lingkungan Gudang',
  'Administrasi',
] as const;

export const PRIORITY_META: Record<
  PriorityLevel,
  {
    label: string;
    description: string;
    badgeVariant: 'success' | 'warning' | 'orange' | 'danger';
    dotClass: string;
    accentBorder: string;
    weight: number;
  }
> = {
  emergency: {
    label: 'Darurat',
    description:
      'Membutuhkan tindakan segera karena terdapat risiko keselamatan atau kerugian serius.',
    badgeVariant: 'danger',
    dotClass: 'bg-red-600',
    accentBorder: 'border-red-200 bg-red-50/60',
    weight: 4,
  },
  high: {
    label: 'Tinggi',
    description:
      'Memerlukan penanganan segera karena berpotensi mengganggu operasional atau menimbulkan kerugian.',
    badgeVariant: 'orange',
    dotClass: 'bg-orange-500',
    accentBorder: 'border-orange-200 bg-orange-50/60',
    weight: 3,
  },
  medium: {
    label: 'Sedang',
    description:
      'Perlu ditangani, tetapi belum mengganggu aktivitas utama gudang.',
    badgeVariant: 'warning',
    dotClass: 'bg-amber-500',
    accentBorder: 'border-amber-200 bg-amber-50/50',
    weight: 2,
  },
  low: {
    label: 'Rendah',
    description: 'Tidak mendesak dan dapat ditangani ketika memungkinkan.',
    badgeVariant: 'success',
    dotClass: 'bg-emerald-600',
    accentBorder: 'border-emerald-200 bg-emerald-50/50',
    weight: 1,
  },
};

export const STATUS_META: Record<
  ReportStatus,
  {
    label: string;
    badgeVariant: 'warning' | 'info' | 'danger' | 'orange' | 'success';
  }
> = {
  pending: {
    label: 'Menunggu Verifikasi',
    badgeVariant: 'warning',
  },
  approved: {
    label: 'Disetujui',
    badgeVariant: 'info',
  },
  rejected: {
    label: 'Ditolak',
    badgeVariant: 'danger',
  },
  in_progress: {
    label: 'Ditindaklanjuti',
    badgeVariant: 'orange',
  },
  completed: {
    label: 'Selesai',
    badgeVariant: 'success',
  },
};

export const IMPACT_META: Record<ImpactLevel, string> = {
  small: 'Kecil',
  medium: 'Sedang',
  large: 'Besar',
};

export const FOLLOW_UP_META: Record<FollowUpAction, string> = {
  none: 'Tidak diperlukan',
  action_required: 'Perlu tindakan',
  briefing_needed: 'Perlu pembahasan briefing',
};

export const MOCK_REPORTS: Report[] = [
  {
    id: 'LPR-001',
    title: 'Atap gudang mengalami kebocoran',
    category: 'Kerusakan Fasilitas',
    description:
      'Terjadi rembesan air hujan dari sambungan atap seng di atas Blok B sisi timur. Genangan mulai terlihat di dekat jalur palet kosong sehingga perlu penambalan segera sebelum stok beras dipindahkan.',
    reporterName: 'Ahmad',
    reporterRole: 'Petugas Gudang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Blok B · Sisi Timur',
    createdAt: '2026-12-09T07:45:00+08:00',
    photoUrl: '/src/assets/images/evidence_roof_leak_1796825798451.jpg',
    submittedPriority: 'high',
    status: 'pending',
  },
  {
    id: 'LPR-002',
    title: 'Sampah menumpuk di area belakang',
    category: 'Kebersihan',
    description:
      'Tumpukan tali strapping bekas, potongan kardus kemasan, dan sisa sapuan halaman belakang menumpuk di koridor servis belakang dan perlu pengangkutan ke tempat pembuangan sementara.',
    reporterName: 'Budi',
    reporterRole: 'Outsourcing Kebersihan',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Koridor Servis Belakang',
    createdAt: '2026-12-09T06:50:00+08:00',
    photoUrl: '/src/assets/images/evidence_waste_pile_1796825796188.jpg',
    submittedPriority: 'low',
    status: 'pending',
  },
  {
    id: 'LPR-003',
    title: 'Kabel listrik terbuka',
    category: 'Keselamatan Kerja',
    description:
      'Penutup kotak sambungan panel listrik di tiang beton dekat pintu masuk 2 terlepas sehingga kabel bertegangan tampak terbuka dan berisiko tersentuh petugas maupun terkena percikan air.',
    reporterName: 'Siti',
    reporterRole: 'Petugas K3 & Administrasi',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Tiang Panel Pintu 2',
    createdAt: '2026-12-09T08:10:00+08:00',
    photoUrl: '/src/assets/images/evidence_exposed_wire_1796825798925.jpg',
    submittedPriority: 'emergency',
    status: 'pending',
  },
  {
    id: 'LPR-004',
    title: 'Lampu area penyimpanan mati',
    category: 'Fasilitas',
    description:
      'Satu unit lampu high-bay LED di lorong tengah Blok C padam total sejak kemarin sore. Pencahayaan di jalur angkut forklift berkurang cukup signifikan.',
    reporterName: 'Andi',
    reporterRole: 'Operator Gudang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Lorong Tengah Blok C',
    createdAt: '2026-12-08T16:20:00+08:00',
    photoUrl: '/src/assets/images/evidence_broken_lamp_1796825798554.jpg',
    submittedPriority: 'medium',
    verifiedPriority: 'medium',
    status: 'in_progress',
    impact: 'medium',
    points: 15,
    verificationNote:
      'Sudah dikoordinasikan dengan teknisi listrik untuk penggantian unit ballast/LED.',
    followUpAction: 'action_required',
    verifiedAt: '2026-12-08T17:05:00+08:00',
    verifiedBy: 'H. Ardiansyah',
  },
  {
    id: 'LPR-005',
    title: 'Penataan karung kurang rapi',
    category: 'Penataan Barang',
    description:
      'Susunan karung beras di salah satu palet Blok A bagian depan terlihat miring pada lapisan atas sehingga perlu dirapikan ulang agar stabil dan aman.',
    reporterName: 'Rina',
    reporterRole: 'Petugas Operasional',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Blok A · Jalur Depan',
    createdAt: '2026-12-06T10:15:00+08:00',
    photoUrl: '/src/assets/images/evidence_sack_stack_1796825798419.jpg',
    submittedPriority: 'low',
    verifiedPriority: 'low',
    status: 'completed',
    impact: 'small',
    points: 10,
    verificationNote:
      'Tim regu kerja telah merapikan ulang tumpukan sesuai standar ikatan kunci.',
    followUpAction: 'none',
    verifiedAt: '2026-12-06T11:30:00+08:00',
    verifiedBy: 'H. Ardiansyah',
  },
  {
    id: 'LPR-006',
    title: 'Saluran drainase halaman depan tersumbat lumpur',
    category: 'Lingkungan Gudang',
    description:
      'Aliran selokan di depan gerbang dermaga muat melambat karena endapan pasir dan daun kering. Berpotensi meluap ke area parkir truk saat hujan deras.',
    reporterName: 'Dedi Kurniawan',
    reporterRole: 'Outsourcing Kebersihan',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Halaman Depan · Gerbang 1',
    createdAt: '2026-12-08T09:30:00+08:00',
    submittedPriority: 'medium',
    verifiedPriority: 'high',
    status: 'approved',
    impact: 'medium',
    points: 20,
    verificationNote:
      'Ditingkatkan menjadi prioritas tinggi karena prakiraan curah hujan minggu ini meningkat.',
    followUpAction: 'action_required',
    verifiedAt: '2026-12-08T11:00:00+08:00',
    verifiedBy: 'H. Ardiansyah',
  },
  {
    id: 'LPR-007',
    title: 'Kalibrasi timbangan digital pos muat bergeser',
    category: 'Permasalahan Operasional',
    description:
      'Pembacaan timbangan lantai 2 ton menunjukkan selisih 0,5 kg saat pengecekan beban uji pagi hari. Perlu penjadwalan pengecekan teknis sebelum penerimaan stok berikutnya.',
    reporterName: 'Hendra Wijaya',
    reporterRole: 'Krani Timbang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Pos Timbang Dermaga',
    createdAt: '2026-12-09T08:00:00+08:00',
    submittedPriority: 'high',
    status: 'pending',
  },
  {
    id: 'LPR-008',
    title: 'Buku log keluar-masuk armada perlu penggantian baru',
    category: 'Administrasi',
    description:
      'Buku register manual pos keamanan tinggal tersisa 4 halaman lagi. Mohon pengadaan buku log cadangan agar pencatatan harian tidak terputus.',
    reporterName: 'Fajar Pratama',
    reporterRole: 'Petugas Keamanan',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Pos Keamanan Utama',
    createdAt: '2026-12-05T14:20:00+08:00',
    submittedPriority: 'low',
    verifiedPriority: 'low',
    status: 'completed',
    impact: 'small',
    points: 10,
    verificationNote: 'Buku register baru telah diserahkan ke pos keamanan.',
    followUpAction: 'none',
    verifiedAt: '2026-12-05T15:10:00+08:00',
    verifiedBy: 'H. Ardiansyah',
  },
  {
    id: 'LPR-009',
    title: 'Pintu rolling door dermaga 3 seret saat dibuka',
    category: 'Kerusakan Fasilitas',
    description:
      'Rel sisi kiri pintu rolling door dermaga 3 macet di ketinggian setengah meter dan mengeluarkan suara gesekan keras. Membutuhkan pelumasan dan penyetelan per.',
    reporterName: 'Wahyu Saputra',
    reporterRole: 'Operator Gudang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Dermaga Bongkar Muat 3',
    createdAt: '2026-12-07T11:45:00+08:00',
    submittedPriority: 'medium',
    verifiedPriority: 'medium',
    status: 'in_progress',
    impact: 'medium',
    points: 15,
    verificationNote:
      'Jadwal perbaikan rel dan pelumasan oleh tim pemeliharaan.',
    followUpAction: 'action_required',
    verifiedAt: '2026-12-07T13:20:00+08:00',
    verifiedBy: 'H. Ardiansyah',
  },
  {
    id: 'LPR-010',
    title: 'Laporan duplikat kondisi lampu lorong Blok C',
    category: 'Fasilitas',
    description:
      'Lampu di lorong Blok C masih mati dan belum menyala pagi ini.',
    reporterName: 'Taufik',
    reporterRole: 'Outsourcing Operasional',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    location: 'Lorong Tengah Blok C',
    createdAt: '2026-12-08T18:05:00+08:00',
    submittedPriority: 'medium',
    status: 'rejected',
    impact: 'small',
    verificationNote:
      'Laporan merupakan duplikasi dari LPR-004 yang sudah masuk jadwal perbaikan teknisi.',
    followUpAction: 'none',
    verifiedAt: '2026-12-08T19:00:00+08:00',
    verifiedBy: 'H. Ardiansyah',
  },
];

export const INITIAL_NOTIFICATIONS: SimulatedNotification[] = [
  {
    id: 'NTF-001',
    title: 'Laporan Darurat Baru: LPR-003',
    description:
      'Kabel listrik terbuka dilaporkan oleh Siti di Tiang Panel Pintu 2.',
    timestamp: '2026-12-09T08:10:00+08:00',
    read: false,
    reportId: 'LPR-003',
    priority: 'emergency',
  },
  {
    id: 'NTF-002',
    title: 'Laporan Prioritas Tinggi: LPR-001',
    description: 'Atap gudang mengalami kebocoran menunggu verifikasi Kagud.',
    timestamp: '2026-12-09T07:45:00+08:00',
    read: false,
    reportId: 'LPR-001',
    priority: 'high',
  },
  {
    id: 'NTF-003',
    title: 'Tindak Lanjut Berjalan: LPR-004',
    description:
      'Teknisi listrik dijadwalkan memeriksa lampu area penyimpanan Blok C.',
    timestamp: '2026-12-08T17:05:00+08:00',
    read: true,
    reportId: 'LPR-004',
    priority: 'medium',
  },
];
