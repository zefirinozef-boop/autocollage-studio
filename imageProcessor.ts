import { PhotoItem } from './types';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

function createResizedObjectUrl(
  img: ImageBitmap | HTMLImageElement,
  maxSide: number,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const srcW = 'naturalWidth' in img ? img.naturalWidth : img.width;
    const srcH = 'naturalHeight' in img ? img.naturalHeight : img.height;
    const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas 2D context unavailable'));
      return;
    }
    ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode resized image'));
          return;
        }
        resolve(URL.createObjectURL(blob));
      },
      'image/jpeg',
      quality
    );
  });
}

async function decodeFile(file: File): Promise<{ bitmap: ImageBitmap | HTMLImageElement; w: number; h: number }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return { bitmap, w: bitmap.width, h: bitmap.height };
    } catch {
      // Fallback to HTMLImageElement
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ bitmap: img, w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Cannot decode ${file.name}`));
    };
    img.src = url;
  });
}

export interface ProcessResult {
  items: PhotoItem[];
  errors: string[];
}

export async function processUploadedFiles(
  files: File[],
  existingCount: number,
  maxPhotos = 200,
  onProgress?: (done: number, total: number) => void
): Promise<ProcessResult> {
  const remaining = Math.max(0, maxPhotos - existingCount);
  const toProcess = files.slice(0, remaining);
  const items: PhotoItem[] = [];
  const errors: string[] = [];

  if (files.length > remaining) {
    errors.push(`Limit reached: only ${remaining} more photo(s) can be added (max ${maxPhotos}).`);
  }

  for (let i = 0; i < toProcess.length; i++) {
    const file = toProcess[i];
    const ext = file.name.toLowerCase();
    const isHeic = ext.endsWith('.heic') || ext.endsWith('.heif') || file.type === 'image/heic';
    const isAllowed = ALLOWED_TYPES.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(ext);

    if (!isAllowed && !isHeic) {
      errors.push(`Unsupported file type: ${file.name}`);
      onProgress?.(i + 1, toProcess.length);
      continue;
    }

    try {
      const { bitmap, w, h } = await decodeFile(file);
      const thumbUrl = await createResizedObjectUrl(bitmap, 220, 0.72);
      const previewUrl = await createResizedObjectUrl(bitmap, 720, 0.84);

      if ('close' in bitmap && typeof bitmap.close === 'function') {
        bitmap.close();
      }

      items.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        name: file.name,
        width: w,
        height: h,
        aspectRatio: h > 0 ? w / h : 1,
        thumbUrl,
        previewUrl,
        cropX: 0.5,
        cropY: 0.5,
      });
    } catch {
      if (isHeic) {
        errors.push(`Browser cannot decode HEIC file "${file.name}". Please convert to JPG/PNG.`);
      } else {
        errors.push(`Corrupted or unreadable image: ${file.name}`);
      }
    }
    onProgress?.(i + 1, toProcess.length);
  }

  return { items, errors };
}

export function revokePhotoUrls(photos: PhotoItem[]) {
  photos.forEach((p) => {
    URL.revokeObjectURL(p.thumbUrl);
    URL.revokeObjectURL(p.previewUrl);
  });
}
