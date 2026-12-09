function normalizeEnvValue(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('MY_')) {
    return '';
  }
  return trimmed;
}

export interface CloudinaryEnvConfig {
  cloudName: string;
  uploadPreset: string;
  folder: string;
}

export const cloudinaryConfig: CloudinaryEnvConfig = {
  cloudName: normalizeEnvValue(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME),
  uploadPreset: normalizeEnvValue(
    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
  ),
  folder:
    normalizeEnvValue(import.meta.env.VITE_CLOUDINARY_FOLDER) || 'gbb/reports',
};

export const isCloudinaryUnsignedConfigured = Boolean(
  cloudinaryConfig.cloudName && cloudinaryConfig.uploadPreset,
);

export function getCloudinaryUploadEndpoint(cloudName: string): string {
  return `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
}
