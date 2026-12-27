import type { MediaContentType } from '../types';

export const ALLOWED_IMAGE_MIME_TYPES: readonly MediaContentType[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
export const MAX_RAW_FILE_BYTES = 15 * 1024 * 1024; // 15 MB pre-compression limit
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB hard Storage rule limit
export const DEFAULT_MAX_DIMENSION = 1600;
export const DEFAULT_QUALITY = 0.82;

export interface OptimizedImageResult {
  blob: Blob;
  previewUrl: string;
  fileName: string;
  displayName: string;
  contentType: MediaContentType;
  width: number;
  height: number;
  sizeBytes: number;
  originalSizeBytes: number;
  compressed: boolean;
}

export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ImageValidationError';
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function getFileExtension(name: string): string {
  const lower = name.trim().toLowerCase();
  const idx = lower.lastIndexOf('.');
  return idx >= 0 ? lower.slice(idx) : '';
}

function extensionForMime(mime: MediaContentType): 'jpg' | 'png' | 'webp' {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'jpg';
}

function sanitizeBaseName(rawName: string): string {
  const withoutExt = rawName.replace(/\.[^/.]+$/, '');
  const ascii = withoutExt
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return ascii && ascii.length >= 2 ? ascii : 'taneen-image';
}

export function generateSafeUniqueFileName(rawName: string, contentType: MediaContentType): string {
  const base = sanitizeBaseName(rawName);
  const stamp = Date.now().toString(36);
  const randBytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(randBytes);
  } else {
    for (let i = 0; i < randBytes.length; i += 1) {
      randBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const rand = Array.from(randBytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 6);
  const ext = extensionForMime(contentType);
  const candidate = `${base}-${stamp}-${rand}.${ext}`;
  return candidate.toLowerCase();
}

export async function detectImageMimeByMagicBytes(file: Blob): Promise<MediaContentType | null> {
  const slice = await file.slice(0, 16).arrayBuffer();
  const bytes = new Uint8Array(slice);
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: "RIFF"...."WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new ImageValidationError('Unable to decode image file.'));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: MediaContentType, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), mime, quality);
  });
}

function formatDisplayName(rawName: string): string {
  const clean = rawName
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim()
    .slice(0, 150);
  return clean || 'TANEEN Image';
}

export async function validateAndOptimizeImage(
  file: File,
  options?: { maxDimension?: number; quality?: number }
): Promise<OptimizedImageResult> {
  if (!file || file.size <= 0) {
    throw new ImageValidationError('Selected file is empty.');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new ImageValidationError(
      `File is too large (${formatBytes(file.size)}). Maximum allowed before compression is ${formatBytes(MAX_RAW_FILE_BYTES)}.`
    );
  }

  const ext = getFileExtension(file.name);
  if (ext && !ALLOWED_IMAGE_EXTENSIONS.includes(ext as (typeof ALLOWED_IMAGE_EXTENSIONS)[number])) {
    throw new ImageValidationError('Only JPG, PNG, and WebP images are supported.');
  }

  if (file.type && !ALLOWED_IMAGE_MIME_TYPES.includes(file.type as MediaContentType)) {
    throw new ImageValidationError('Unsupported image format. Please choose JPG, PNG, or WebP.');
  }

  const detectedMime = await detectImageMimeByMagicBytes(file);
  if (!detectedMime) {
    throw new ImageValidationError(
      'Invalid image signature. The file does not appear to be a real JPG, PNG, or WebP image.'
    );
  }

  const maxDim = options?.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const quality = options?.quality ?? DEFAULT_QUALITY;
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadHtmlImage(objectUrl);
    const naturalW = img.naturalWidth;
    const naturalH = img.naturalHeight;

    if (!naturalW || !naturalH || naturalW > 10000 || naturalH > 10000) {
      throw new ImageValidationError('Image dimensions are invalid or exceed 10,000px.');
    }

    const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      if (file.size > MAX_UPLOAD_BYTES) {
        throw new ImageValidationError('Unable to compress image and file exceeds 5 MB limit.');
      }
      const fileName = generateSafeUniqueFileName(file.name, detectedMime);
      return {
        blob: file,
        previewUrl: objectUrl,
        fileName,
        displayName: formatDisplayName(file.name),
        contentType: detectedMime,
        width: naturalW,
        height: naturalH,
        sizeBytes: file.size,
        originalSizeBytes: file.size,
        compressed: false,
      };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer WebP for best compression ratio, fall back to JPEG or keep PNG when unsupported.
    let outputMime: MediaContentType = 'image/webp';
    let encodedBlob = await canvasToBlob(canvas, outputMime, quality);

    // If browser doesn't support WebP canvas encoding, it silently falls back to image/png.
    if (!encodedBlob || (encodedBlob.type && encodedBlob.type !== 'image/webp')) {
      outputMime = detectedMime === 'image/png' ? 'image/png' : 'image/jpeg';
      encodedBlob = await canvasToBlob(canvas, outputMime, outputMime === 'image/jpeg' ? quality : undefined);
    }

    // If re-encoding exceeded 5 MB, try JPEG with lower quality steps.
    if (encodedBlob && encodedBlob.size > MAX_UPLOAD_BYTES) {
      for (const fallbackQuality of [0.72, 0.6, 0.5]) {
        const retry = await canvasToBlob(canvas, 'image/jpeg', fallbackQuality);
        if (retry && retry.size <= MAX_UPLOAD_BYTES) {
          encodedBlob = retry;
          outputMime = 'image/jpeg';
          break;
        }
      }
    }

    // Keep the original if it is smaller and already within bounds/dimensions.
    const shouldKeepOriginal =
      scale === 1 &&
      file.size <= MAX_UPLOAD_BYTES &&
      (!encodedBlob || encodedBlob.size >= file.size);

    const finalBlob = shouldKeepOriginal ? file : (encodedBlob || file);
    const finalMime: MediaContentType = shouldKeepOriginal ? detectedMime : outputMime;
    const finalW = shouldKeepOriginal ? naturalW : targetW;
    const finalH = shouldKeepOriginal ? naturalH : targetH;

    if (finalBlob.size > MAX_UPLOAD_BYTES) {
      throw new ImageValidationError(
        `Optimized image is still too large (${formatBytes(finalBlob.size)}). Maximum upload size is ${formatBytes(MAX_UPLOAD_BYTES)}.`
      );
    }

    if (shouldKeepOriginal) {
      return {
        blob: finalBlob,
        previewUrl: objectUrl,
        fileName: generateSafeUniqueFileName(file.name, finalMime),
        displayName: formatDisplayName(file.name),
        contentType: finalMime,
        width: finalW,
        height: finalH,
        sizeBytes: finalBlob.size,
        originalSizeBytes: file.size,
        compressed: false,
      };
    }

    URL.revokeObjectURL(objectUrl);
    return {
      blob: finalBlob,
      previewUrl: URL.createObjectURL(finalBlob),
      fileName: generateSafeUniqueFileName(file.name, finalMime),
      displayName: formatDisplayName(file.name),
      contentType: finalMime,
      width: finalW,
      height: finalH,
      sizeBytes: finalBlob.size,
      originalSizeBytes: file.size,
      compressed: finalBlob.size < file.size || scale < 1,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}
