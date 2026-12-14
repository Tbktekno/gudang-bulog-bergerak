import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { doc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured, OperationType } from '@/config/firebase';
import {
  ACCEPTED_PHOTO_TYPES,
  getFieldActionLabel,
  MAX_PHOTO_FILE_SIZE_BYTES,
} from '@/constants/report';
import { ACTIVE_WAREHOUSE_NAME } from '@/data/mockReports';
import { uploadEvidenceToCloudinary } from '@/services/cloudinaryService';
import {
  blobToDataUrl,
  compressImageToWebp,
  EVIDENCE_IMAGE_COMPRESSION_OPTIONS,
  replaceFileExtension,
} from '@/services/imageCompressionService';
import type {
  EvidencePhoto,
  PriorityLevel,
  SubmittedWarehouseReport,
  UrgencyLevel,
  WarehouseReportFormValues,
} from '@/types/report';

const STORAGE_KEY = 'gbb_submitted_reports_v1';

function generateTicketCode(date: Date): string {
  const datePart = format(date, 'yyyyMMdd');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `GBB-${datePart}-${randomPart}`;
}

function generateReportDocumentId(date: Date): string {
  const datePart = format(date, 'yyyyMMdd');
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `LPR-${datePart}-${randomPart}`;
}

export function mapUrgencyToPriority(urgency: UrgencyLevel): PriorityLevel {
  switch (urgency) {
    case 'Darurat':
      return 'emergency';
    case 'Tinggi':
      return 'high';
    case 'Sedang':
      return 'medium';
    case 'Rendah':
    default:
      return 'low';
  }
}

export function validatePhotoFile(file: File): string | null {
  const isAcceptedType =
    ACCEPTED_PHOTO_TYPES.includes(file.type) || file.type.startsWith('image/');
  if (!isAcceptedType) {
    return `Format "${file.name}" tidak didukung. Gunakan JPG, PNG, atau WebP.`;
  }
  if (file.size > MAX_PHOTO_FILE_SIZE_BYTES) {
    return `Ukuran "${file.name}" melebihi batas 5 MB.`;
  }
  return null;
}

export async function processEvidenceImage(file: File): Promise<EvidencePhoto> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  try {
    // Kompres & konversi ke WebP di browser sebelum laporan dikirim.
    const compressed = await compressImageToWebp(
      file,
      EVIDENCE_IMAGE_COMPRESSION_OPTIONS,
    );

    return {
      id,
      name: replaceFileExtension(file.name, compressed.extension),
      size: compressed.compressedSize,
      type: compressed.mimeType,
      previewUrl: compressed.dataUrl,
      width: compressed.width,
      height: compressed.height,
      originalSize: compressed.originalSize,
    };
  } catch {
    // Browser gagal men-dekode/meng-encode gambar: pertahankan berkas asli
    // agar pelapor tetap bisa mengirim laporan.
    return {
      id,
      name: file.name,
      size: file.size,
      type: file.type || 'image/jpeg',
      previewUrl: await blobToDataUrl(file),
    };
  }
}

export function saveReportLocally(
  values: WarehouseReportFormValues,
  overrides?: Partial<SubmittedWarehouseReport>,
): SubmittedWarehouseReport {
  const now = new Date();
  const submittedReport: SubmittedWarehouseReport = {
    ...values,
    id: overrides?.id ?? generateReportDocumentId(now),
    ticketCode: overrides?.ticketCode ?? generateTicketCode(now),
    submittedAt: overrides?.submittedAt ?? now.toISOString(),
    syncedToBackend: overrides?.syncedToBackend ?? false,
    photoStorage: overrides?.photoStorage ?? 'local-fallback',
  };

  try {
    const existingRaw = localStorage.getItem(STORAGE_KEY);
    const existing: SubmittedWarehouseReport[] = existingRaw
      ? (JSON.parse(existingRaw) as SubmittedWarehouseReport[])
      : [];
    const updated = [submittedReport, ...existing].slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika penyimpanan lokal penuh agar alur konfirmasi tetap berjalan
  }

  return submittedReport;
}

export async function submitReportToBackend(
  values: WarehouseReportFormValues,
): Promise<SubmittedWarehouseReport> {
  const now = new Date();
  const reportId = generateReportDocumentId(now);
  const ticketCode = generateTicketCode(now);
  const submittedAt = now.toISOString();

  const uploadResults = await Promise.all(
    values.evidencePhotos.map((photo) => uploadEvidenceToCloudinary(photo)),
  );

  const updatedPhotos = uploadResults.map((res) => res.photo);
  const evidenceUrls = uploadResults
    .map((res) => res.remoteUrl)
    .filter((url): url is string => Boolean(url && url.startsWith('https://')));

  const usedCloudinary = uploadResults.some(
    (res) => res.storageProvider === 'cloudinary',
  );

  let syncedToBackend = false;

  if (isFirebaseConfigured && db) {
    const firestorePayload: Record<string, unknown> = {
      id: reportId,
      ticketCode,
      title: values.title.trim(),
      category: 'Lingkungan Gudang',
      description: values.description.trim(),
      reporterName: values.reporterName.trim(),
      warehouse: ACTIVE_WAREHOUSE_NAME,
      location: values.unitLocation.trim(),
      createdAt: submittedAt,
      submittedPriority: mapUrgencyToPriority(values.urgency),
      fieldAction: values.fieldAction,
      status: 'pending',
    };

    if (evidenceUrls.length > 0) {
      firestorePayload.photoUrl = evidenceUrls[0];
      firestorePayload.evidenceUrls = evidenceUrls.slice(0, 4);
    }

    try {
      await setDoc(doc(db, 'reports', reportId), firestorePayload);
      syncedToBackend = true;
    } catch (error) {
      // Jangan gagalkan alur pelaporan: simpan lokal sebagai fallback
      // hingga aturan Firestore / koneksi siap.
      console.error(
        'Firestore Error:',
        JSON.stringify({
          error: error instanceof Error ? error.message : String(error),
          operationType: OperationType.CREATE,
          path: `reports/${reportId}`,
        }),
      );
    }
  }

  return saveReportLocally(
    {
      ...values,
      evidencePhotos: updatedPhotos,
    },
    {
      id: reportId,
      ticketCode,
      submittedAt,
      syncedToBackend,
      photoStorage: usedCloudinary ? 'cloudinary' : 'local-fallback',
    },
  );
}

export function formatReportTimestamp(isoDate: string): string {
  return format(new Date(isoDate), 'dd MMM yyyy, HH:mm', { locale: idLocale });
}

export function buildReportSummaryText(
  report: SubmittedWarehouseReport,
): string {
  return [
    `LAPORAN KONDISI GUDANG — ${report.ticketCode}`,
    `Waktu: ${formatReportTimestamp(report.submittedAt)} WIB`,
    `Nama Pelapor: ${report.reporterName}`,
    `Unit / Lokasi: ${report.unitLocation}`,
    `Urgensi: ${report.urgency}`,
    `Judul Laporan: ${report.title}`,
    `Deskripsi: ${report.description}`,
    `Aksi Penanganan: ${getFieldActionLabel(report.fieldAction)}${
      report.fieldAction === 'resolved'
        ? ' (dapat dinilai bonus poin oleh Kepala Gudang saat verifikasi)'
        : ''
    }`,
    `Lampiran Foto: ${report.evidencePhotos.length} berkas`,
  ].join('\n');
}
