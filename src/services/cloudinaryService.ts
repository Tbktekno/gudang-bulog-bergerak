import {
  cloudinaryConfig,
  getCloudinaryUploadEndpoint,
  isCloudinaryUnsignedConfigured,
} from '@/config/cloudinary';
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

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64Data] = dataUrl.split(',');
  if (!base64Data) {
    throw new Error('Data gambar tidak valid.');
  }
  const mimeMatch = header.match(/data:(.*?);base64/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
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

  const fileBlob = dataUrlToBlob(photo.previewUrl);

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
    formData.append('file', fileBlob, photo.name || 'evidence.jpg');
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
    formData.append('file', fileBlob, photo.name || 'evidence.jpg');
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
