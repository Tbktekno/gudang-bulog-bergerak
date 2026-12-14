import { z } from 'zod';
import { MAX_EVIDENCE_PHOTOS, WAREHOUSE_LOCATIONS } from '@/constants/report';

export const evidencePhotoSchema = z.object({
  id: z.string(),
  name: z.string(),
  size: z.number(),
  type: z.string(),
  previewUrl: z.string().min(1),
  width: z.number().optional(),
  height: z.number().optional(),
  originalSize: z.number().optional(),
});

export const warehouseReportSchema = z.object({
  reporterName: z
    .string()
    .trim()
    .min(2, 'Nama pelapor minimal 2 karakter.')
    .max(80, 'Nama pelapor maksimal 80 karakter.'),
  unitLocation: z
    .string()
    .trim()
    .min(1, 'Unit atau lokasi gudang wajib dipilih.')
    .refine(
      (value) => (WAREHOUSE_LOCATIONS as readonly string[]).includes(value),
      'Pilih unit atau lokasi gudang dari daftar yang tersedia.',
    ),
  urgency: z.enum(['Rendah', 'Sedang', 'Tinggi', 'Darurat'], {
    message: 'Pilih tingkat urgensi laporan.',
  }),
  title: z
    .string()
    .trim()
    .min(5, 'Judul laporan minimal 5 karakter.')
    .max(120, 'Judul laporan maksimal 120 karakter.'),
  description: z
    .string()
    .trim()
    .min(10, 'Jelaskan kondisi minimal 10 karakter agar mudah ditindaklanjuti.')
    .max(1500, 'Deskripsi maksimal 1.500 karakter.'),
  fieldAction: z.enum(['resolved', 'unresolved', 'cannot_resolve'], {
    message: 'Pilih status aksi penanganan temuan.',
  }),
  evidencePhotos: z
    .array(evidencePhotoSchema)
    .max(
      MAX_EVIDENCE_PHOTOS,
      `Maksimal ${MAX_EVIDENCE_PHOTOS} foto bukti dapat dilampirkan.`,
    ),
});

export type WarehouseReportSchemaInput = z.infer<typeof warehouseReportSchema>;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(0)} KB`;
  }
  return `${(kb / 1024).toFixed(1)} MB`;
}
