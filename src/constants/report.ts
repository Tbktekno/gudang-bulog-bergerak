import type { FieldActionStatus, UrgencyLevel } from '@/types/report';

export interface UrgencyOption {
  value: UrgencyLevel;
  label: string;
  shortHint: string;
  guidance: string;
}

export const URGENCY_OPTIONS: UrgencyOption[] = [
  {
    value: 'Rendah',
    label: 'Rendah',
    shortHint: 'Pemeliharaan ringan',
    guidance: 'Kondisi minor yang tidak mengganggu operasional gudang.',
  },
  {
    value: 'Sedang',
    label: 'Sedang',
    shortHint: 'Perlu tindak lanjut',
    guidance: 'Membutuhkan perbaikan terjadwal dalam waktu dekat.',
  },
  {
    value: 'Tinggi',
    label: 'Tinggi',
    shortHint: 'Ganggu operasional',
    guidance: 'Berpotensi merusak komoditas atau menghambat alur kerja.',
  },
  {
    value: 'Darurat',
    label: 'Darurat',
    shortHint: 'Risiko K3 / kritis',
    guidance: 'Membahayakan keselamatan kerja atau keamanan stok segera.',
  },
];

export interface FieldActionOption {
  value: FieldActionStatus;
  label: string;
  shortHint: string;
  description: string;
  badgeVariant: 'success' | 'warning' | 'neutral';
  dotClass: string;
}

export const FIELD_ACTION_OPTIONS: FieldActionOption[] = [
  {
    value: 'resolved',
    label: 'Sudah Diselesaikan',
    shortHint: 'Tuntas di lapangan',
    description:
      'Temuan sudah ditangani langsung di lapangan oleh pelapor. Kepala Gudang dapat memberikan bonus poin tambahan saat verifikasi.',
    badgeVariant: 'success',
    dotClass: 'bg-emerald-600',
  },
  {
    value: 'unresolved',
    label: 'Belum Diselesaikan',
    shortHint: 'Perlu tindak lanjut',
    description:
      'Temuan masih memerlukan tindak lanjut dari tim gudang dan belum tuntas di lapangan.',
    badgeVariant: 'warning',
    dotClass: 'bg-amber-500',
  },
  {
    value: 'cannot_resolve',
    label: 'Tidak Dapat Diselesaikan',
    shortHint: 'Butuh bantuan teknis',
    description:
      'Temuan tidak dapat diselesaikan langsung di lapangan karena membutuhkan bantuan teknis, alat, atau sumber daya tambahan.',
    badgeVariant: 'neutral',
    dotClass: 'bg-neutral-dark/50',
  },
];

export function getFieldActionOption(
  action?: FieldActionStatus,
): FieldActionOption | undefined {
  return FIELD_ACTION_OPTIONS.find((option) => option.value === action);
}

export function getFieldActionLabel(action?: FieldActionStatus): string {
  return getFieldActionOption(action)?.label ?? 'Tidak Tercatat';
}

export const WAREHOUSE_LOCATIONS = [
  'Gd Tuoy',
  'Gd Mataiwoi',
  'Gd Jr Perkasa',
  'Gd SRG Pemda Konawe',
  'Gd Wawowanggu Toroaha',
] as const;

export type WarehouseLocation = (typeof WAREHOUSE_LOCATIONS)[number];

export const REPORT_SCOPE_ITEMS = [
  {
    title: 'Kerusakan Fasilitas',
    detail: 'Kebocoran atap, pintu rol, lantai, pencahayaan, dan ventilasi.',
  },
  {
    title: 'Kebersihan & Sanitasi',
    detail: 'Pengelolaan limbah, genangan air, sanitasi area penyimpanan.',
  },
  {
    title: 'Keselamatan Kerja (K3)',
    detail: 'APAR, jalur evakuasi, alat angkut, instalasi kelistrikan.',
  },
  {
    title: 'Operasional Gudang',
    detail: 'Kendala timbangan, palet, akses keluar-masuk armada.',
  },
];

export const MAX_EVIDENCE_PHOTOS = 4;
export const MAX_PHOTO_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ACCEPTED_PHOTO_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
];
