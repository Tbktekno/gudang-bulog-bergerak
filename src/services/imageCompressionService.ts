/**
 * Kompresi & konversi gambar bukti laporan ke WebP sepenuhnya di browser.
 *
 * Alur: berkas asli → decode (createImageBitmap) → render ke OffscreenCanvas →
 * encode WebP. Pemrosesan berjalan asinkron di luar alur render form sehingga
 * foto pelapor tidak memblokir interaksi. Bila browser tidak mendukung encoder
 * WebP, hasil otomatis jatuh ke JPEG agar unggahan tetap berjalan.
 */

export interface ImageCompressionOptions {
  /** Sisi terpanjang gambar setelah dikompres. */
  maxDimension?: number;
  /** Kualitas encoder 0–1. */
  quality?: number;
}

export interface CompressedImage {
  blob: Blob;
  dataUrl: string;
  mimeType: string;
  extension: 'webp' | 'jpg' | 'png';
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
}

export const EVIDENCE_IMAGE_COMPRESSION_OPTIONS = {
  maxDimension: 1280,
  quality: 0.8,
} satisfies ImageCompressionOptions;

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  dispose: () => void;
}

let webpEncodingSupported: boolean | null = null;

function supportsWebpEncoding(): boolean {
  if (webpEncodingSupported !== null) {
    return webpEncodingSupported;
  }

  if (typeof document === 'undefined') {
    webpEncodingSupported = typeof OffscreenCanvas !== 'undefined';
    return webpEncodingSupported;
  }

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    webpEncodingSupported = canvas
      .toDataURL('image/webp')
      .startsWith('data:image/webp');
  } catch {
    webpEncodingSupported = false;
  }

  return webpEncodingSupported;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, payload] = dataUrl.split(',');
  if (!header || !payload) {
    throw new Error('Data gambar tidak valid.');
  }

  const mimeType = /data:([^;]+)/.exec(header)?.[1] || 'image/jpeg';
  const isBase64 = /;base64/i.test(header);

  if (!isBase64) {
    return new Blob([new TextEncoder().encode(decodeURIComponent(payload))], {
      type: mimeType,
    });
  }

  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new Blob([bytes], { type: mimeType });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca gambar hasil kompresi.'));
      }
    };
    reader.onerror = () =>
      reject(new Error('Gagal membaca gambar hasil kompresi.'));
    reader.readAsDataURL(blob);
  });
}

export function replaceFileExtension(
  fileName: string,
  extension: string,
): string {
  const baseName = fileName.trim().replace(/\.[^./\\]+$/, '');
  return `${baseName || 'evidence'}.${extension}`;
}

function fitWithin(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }

  const scale = maxDimension / Math.max(width, height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'));
    image.src = src;
  });
}

async function decodeImage(blob: Blob): Promise<DecodedImage> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        dispose: () => bitmap.close(),
      };
    } catch {
      // Beberapa format (mis. HEIC tertentu) tidak didukung createImageBitmap.
      // Lanjutkan dengan elemen <img> agar dekoder bawaan browser tetap dicoba.
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    const image = await loadImageElement(objectUrl);
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    if (!width || !height) {
      throw new Error('Dimensi gambar tidak valid.');
    }
    return {
      source: image,
      width,
      height,
      dispose: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

async function encodeImage(
  source: CanvasImageSource,
  width: number,
  height: number,
  quality: number,
): Promise<Blob> {
  const preferWebp = supportsWebpEncoding();
  const mimeType = preferWebp ? 'image/webp' : 'image/jpeg';

  // OffscreenCanvas meng-encode gambar di luar thread utama.
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d');
    if (context && typeof canvas.convertToBlob === 'function') {
      drawOpaqueImage(context, source, width, height);
      try {
        const blob = await canvas.convertToBlob({ type: mimeType, quality });
        if (blob.size > 0) {
          return blob;
        }
      } catch {
        // Fallback ke canvas biasa di bawah.
      }
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D tidak tersedia untuk mengompres gambar.');
  }
  drawOpaqueImage(context, source, width, height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        if (preferWebp) {
          canvas.toBlob(
            (jpegBlob) => {
              if (jpegBlob) {
                resolve(jpegBlob);
              } else {
                reject(new Error('Gagal mengompres gambar.'));
              }
            },
            'image/jpeg',
            quality,
          );
          return;
        }
        reject(new Error('Gagal mengompres gambar.'));
      },
      mimeType,
      quality,
    );
  });
}

/**
 * Latar putih menjaga foto tetap wajar bila encoder harus jatuh ke JPEG
 * (JPEG tidak mendukung transparansi).
 */
function drawOpaqueImage(
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  source: CanvasImageSource,
  width: number,
  height: number,
) {
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  context.drawImage(source, 0, 0, width, height);
}

/**
 * Mengompres gambar (berkas/Blob/data URL) menjadi WebP. Bila encoder WebP
 * tidak tersedia, hasilnya JPEG dengan kualitas yang sama.
 */
export async function compressImageToWebp(
  source: Blob | string,
  options: ImageCompressionOptions = {},
): Promise<CompressedImage> {
  const maxDimension =
    options.maxDimension ?? EVIDENCE_IMAGE_COMPRESSION_OPTIONS.maxDimension;
  const quality = options.quality ?? EVIDENCE_IMAGE_COMPRESSION_OPTIONS.quality;

  const originalBlob =
    typeof source === 'string' ? dataUrlToBlob(source) : source;
  const decoded = await decodeImage(originalBlob);

  try {
    const target = fitWithin(decoded.width, decoded.height, maxDimension);
    const blob = await encodeImage(
      decoded.source,
      target.width,
      target.height,
      quality,
    );
    const mimeType = blob.type || 'image/webp';
    const extension: CompressedImage['extension'] =
      mimeType === 'image/webp'
        ? 'webp'
        : mimeType === 'image/png'
          ? 'png'
          : 'jpg';

    return {
      blob,
      dataUrl: await blobToDataUrl(blob),
      mimeType,
      extension,
      width: target.width,
      height: target.height,
      originalSize: originalBlob.size,
      compressedSize: blob.size,
    };
  } finally {
    decoded.dispose();
  }
}
