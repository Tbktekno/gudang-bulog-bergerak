import {
  cloudinaryConfig,
  getCloudinaryUploadEndpoint,
  isCloudinaryUnsignedConfigured,
} from '@/config/cloudinary';
import {
  compressImageToWebp,
  dataUrlToBlob,
  EVIDENCE_IMAGE_COMPRESSION_OPTIONS,
  replaceFileExtension,
} from '@/services/imageCompressionService';
import type { EvidencePhoto } from '@/types/report';

export interface UploadedEvidenceResult {
  photo: EvidencePhoto;
  storageProvider: 'cloudinary' | 'local-fallback';
  remoteUrl?: string;
  publicId?: string;
}

interface CloudinarySignatureResponse {
  configured: boolean;
  signature?: string;
  timestamp?: number;
  apiKey?: string;
  cloudName?: string;
  folder?: string;
}

interface CloudinaryUploadApiResponse {
  secure_url?: string;
  public_id?: string;
  error?: { message?: string };
}

interface PreparedEvidenceFile {
  blob: Blob;
  fileName: string;
}

/**
 * Pastikan berkas yang dikirim ke Cloudinary selalu WebP. Foto lama/berkas
 * yang belum terkonversi (mis. laporan tersimpan lokal) dikompres ulang di
 * background sebelum diunggah sehingga tidak membebani jaringan.
 */
async function prepareEvidenceFile(
  photo: EvidencePhoto,
): Promise<PreparedEvidenceFile> {
  const originalBlob = dataUrlToBlob(photo.previewUrl);
  const originalName = photo.name?.trim() || 'evidence';

  if (originalBlob.type === 'image/webp') {
    return {
      blob: originalBlob,
      fileName: replaceFileExtension(originalName, 'webp'),
    };
  }

  try {
    const compressed = await compressImageToWebp(
      originalBlob,
      EVIDENCE_IMAGE_COMPRESSION_OPTIONS,
    );
    return {
      blob: compressed.blob,
      fileName: replaceFileExtension(originalName, compressed.extension),
    };
  } catch {
    // Biarkan Cloudinary melakukan konversi bila browser tidak bisa.
    return { blob: originalBlob, fileName: originalName };
  }
}

async function fetchSignedUploadParams(): Promise<CloudinarySignatureResponse | null> {
  try {
    const response = await fetch('/api/cloudinary/signature', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder: cloudinaryConfig.folder }),
    });
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as CloudinarySignatureResponse;
    if (!payload.configured) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function uploadEvidenceToCloudinary(
  photo: EvidencePhoto,
): Promise<UploadedEvidenceResult> {
  if (photo.remoteUrl) {
    return {
      photo,
      storageProvider: 'cloudinary',
      remoteUrl: photo.remoteUrl,
      publicId: photo.cloudinaryPublicId,
    };
  }

  const { blob: fileBlob, fileName } = await prepareEvidenceFile(photo);

  // 1) Gunakan signed upload dari backend Express apabila CLOUDINARY_API_SECRET tersedia
  const signedParams = await fetchSignedUploadParams();
  if (
    signedParams?.configured &&
    signedParams.cloudName &&
    signedParams.apiKey &&
    signedParams.signature &&
    signedParams.timestamp
  ) {
    const formData = new FormData();
    formData.append('file', fileBlob, fileName);
    formData.append('api_key', signedParams.apiKey);
    formData.append('timestamp', String(signedParams.timestamp));
    formData.append('signature', signedParams.signature);
    if (signedParams.folder) {
      formData.append('folder', signedParams.folder);
    }

    const res = await fetch(
      getCloudinaryUploadEndpoint(signedParams.cloudName),
      {
        method: 'POST',
        body: formData,
      },
    );
    const data = (await res.json()) as CloudinaryUploadApiResponse;
    if (!res.ok || !data.secure_url) {
      throw new Error(
        data.error?.message || 'Gagal mengunggah foto bukti ke Cloudinary.',
      );
    }

    return {
      photo: {
        ...photo,
        remoteUrl: data.secure_url,
        cloudinaryPublicId: data.public_id,
      },
      storageProvider: 'cloudinary',
      remoteUrl: data.secure_url,
      publicId: data.public_id,
    };
  }

  // 2) Fallback ke mode unsigned preset apabila VITE_CLOUDINARY_* diisi
  if (isCloudinaryUnsignedConfigured) {
    const formData = new FormData();
    formData.append('file', fileBlob, fileName);
    formData.append('upload_preset', cloudinaryConfig.uploadPreset);
    formData.append('folder', cloudinaryConfig.folder);

    const res = await fetch(
      getCloudinaryUploadEndpoint(cloudinaryConfig.cloudName),
      {
        method: 'POST',
        body: formData,
      },
    );
    const data = (await res.json()) as CloudinaryUploadApiResponse;
    if (!res.ok || !data.secure_url) {
      throw new Error(
        data.error?.message || 'Gagal mengunggah foto bukti ke Cloudinary.',
      );
    }

    return {
      photo: {
        ...photo,
        remoteUrl: data.secure_url,
        cloudinaryPublicId: data.public_id,
      },
      storageProvider: 'cloudinary',
      remoteUrl: data.secure_url,
      publicId: data.public_id,
    };
  }

  // 3) Fallback lokal terkompresi apabila Cloudinary belum dikonfigurasi
  return {
    photo,
    storageProvider: 'local-fallback',
  };
}
