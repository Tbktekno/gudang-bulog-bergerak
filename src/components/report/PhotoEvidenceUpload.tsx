import { Camera, ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { MAX_EVIDENCE_PHOTOS } from '@/constants/report';
import {
  processEvidenceImage,
  validatePhotoFile,
} from '@/services/reportService';
import type { EvidencePhoto } from '@/types/report';
import { cn } from '@/utils/cn';
import { formatFileSize } from '@/utils/reportSchema';

interface PhotoEvidenceUploadProps {
  photos: EvidencePhoto[];
  onChange: (photos: EvidencePhoto[]) => void;
}

export function PhotoEvidenceUpload({
  photos,
  onChange,
}: PhotoEvidenceUploadProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const remainingSlots = MAX_EVIDENCE_PHOTOS - photos.length;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) {
      return;
    }

    setUploadError(null);

    if (remainingSlots <= 0) {
      setUploadError(
        `Maksimal ${MAX_EVIDENCE_PHOTOS} foto bukti per laporan sudah tercapai.`,
      );
      return;
    }

    const incomingFiles = Array.from(fileList).slice(0, remainingSlots);
    if (fileList.length > remainingSlots) {
      setUploadError(
        `Hanya ${remainingSlots} foto tambahan yang dapat dimuat (maksimal ${MAX_EVIDENCE_PHOTOS} foto).`,
      );
    }

    const validFiles: File[] = [];
    for (const file of incomingFiles) {
      const validationMessage = validatePhotoFile(file);
      if (validationMessage) {
        setUploadError(validationMessage);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      return;
    }

    setIsProcessing(true);
    try {
      const processed = await Promise.all(
        validFiles.map((file) => processEvidenceImage(file)),
      );
      onChange([...photos, ...processed]);
    } catch {
      setUploadError(
        'Sebagian foto gagal diproses. Silakan coba unggah ulang.',
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileInputChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    await handleFiles(event.target.files);
    event.target.value = '';
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    await handleFiles(event.dataTransfer.files);
  };

  const handleRemovePhoto = (photoId: string) => {
    setUploadError(null);
    onChange(photos.filter((photo) => photo.id !== photoId));
  };

  return (
    <div className="space-y-3">
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Pilih foto bukti dari galeri atau perangkat"
      />

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Ambil foto bukti langsung dengan kamera"
      />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'rounded-xl border border-dashed p-4 transition-colors sm:p-5',
          isDragging
            ? 'border-primary-dark bg-primary/10'
            : 'border-border bg-background/70',
        )}
      >
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-sm font-medium text-neutral-dark">
              {isProcessing
                ? 'Mengompres foto ke WebP...'
                : 'Lampirkan foto kondisi lapangan'}
            </p>
            <p className="text-xs text-neutral-dark/65">
              Format JPG, PNG, atau WebP · Maks. 5 MB per foto · Otomatis
              dikompres ke WebP ·{' '}
              <span className="font-mono tabular-nums">
                {photos.length}/{MAX_EVIDENCE_PHOTOS}
              </span>{' '}
              terlampir
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button
              type="button"
              disabled={remainingSlots <= 0 || isProcessing}
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-primary-dark/25 bg-surface px-4 py-2 text-sm font-medium text-primary-dark transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ambil Foto</span>
            </button>

            <button
              type="button"
              disabled={remainingSlots <= 0 || isProcessing}
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary-dark px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Pilih File</span>
            </button>
          </div>
        </div>
      </div>

      {uploadError ? (
        <p role="alert" className="text-xs font-medium text-red-700">
          {uploadError}
        </p>
      ) : null}

      {photos.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="group relative overflow-hidden rounded-xl border border-border bg-surface"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-background">
                <img
                  src={photo.previewUrl}
                  alt={`Bukti foto ${index + 1}: ${photo.name}`}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border px-2.5 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-neutral-dark">
                    {photo.name}
                  </p>
                  <p
                    className="font-mono text-[11px] tabular-nums text-neutral-dark/60"
                    title={
                      photo.originalSize
                        ? `Ukuran asli ${formatFileSize(photo.originalSize)}`
                        : undefined
                    }
                  >
                    {formatFileSize(photo.size)}
                    {photo.type === 'image/webp' ? (
                      <span className="ml-1 text-primary-dark">WebP</span>
                    ) : null}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemovePhoto(photo.id)}
                  aria-label={`Hapus foto ${photo.name}`}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-neutral-dark/60 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
