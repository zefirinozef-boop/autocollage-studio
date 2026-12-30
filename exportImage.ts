import {
  CollageSettings,
  ExportOptions,
  NormalizedRect,
  PhotoItem,
  getAspectDimensions,
} from './types';
import { renderCollageToCanvas } from './canvasRenderer';

export async function exportCollageImage(
  photos: PhotoItem[],
  rects: NormalizedRect[],
  settings: CollageSettings,
  exportOptions: ExportOptions,
  onProgress?: (done: number, total: number) => void
): Promise<{ blob: Blob; filename: string; usedShareFallback: boolean }> {
  const baseShort = parseInt(exportOptions.resolutionKey, 10);
  const { width, height } = getAspectDimensions(
    settings.aspectRatio,
    settings.customWidth,
    settings.customHeight,
    baseShort
  );

  const canvas = document.createElement('canvas');
  await renderCollageToCanvas(canvas, photos, rects, settings, {
    width,
    height,
    useFullResolution: true,
    onProgress,
  });

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Export failed (canvas memory limit or unsupported format).'))),
      exportOptions.format,
      exportOptions.format === 'image/png' ? undefined : exportOptions.quality
    );
  });

  const ext =
    exportOptions.format === 'image/png'
      ? 'png'
      : exportOptions.format === 'image/webp'
      ? 'webp'
      : 'jpg';
  const filename = `autocollage-${width}x${height}.${ext}`;

  const file = new File([blob], filename, { type: exportOptions.format });
  const isIOS = /iP(hone|ad|od)/i.test(navigator.userAgent);
  if (isIOS && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'AutoCollage Studio' });
      return { blob, filename, usedShareFallback: true };
    } catch {
      // Fall through to standard download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  return { blob, filename, usedShareFallback: false };
}
