import { CollageSettings, NormalizedRect, PhotoItem } from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

export async function renderCollageToCanvas(
  canvas: HTMLCanvasElement,
  photos: PhotoItem[],
  rects: NormalizedRect[],
  settings: CollageSettings,
  options: {
    width: number;
    height: number;
    useFullResolution?: boolean;
    onProgress?: (done: number, total: number) => void;
    signal?: AbortSignal;
  }
): Promise<void> {
  const { width, height, useFullResolution = false, onProgress, signal } = options;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize Canvas 2D context');

  const scaleFactor = width / 1080;
  const borderWidth = settings.borderThickness * scaleFactor;
  const radius = settings.cornerRadius * scaleFactor;

  ctx.save();
  ctx.fillStyle = settings.backgroundColor;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  if (settings.titleText.trim()) {
    ctx.save();
    ctx.fillStyle = settings.titleColor;
    ctx.font = `700 ${Math.round(38 * scaleFactor)}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(settings.titleText.trim(), width / 2, settings.padding * scaleFactor + 28 * scaleFactor);
    ctx.restore();
  }

  const photoMap = new Map(photos.map((p) => [p.id, p]));
  const ordered = [...rects].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));

  for (let i = 0; i < ordered.length; i++) {
    if (signal?.aborted) return;

    const r = ordered[i];
    const photo = photoMap.get(r.photoId);
    if (!photo) continue;

    const x = r.x * width;
    const y = r.y * height;
    const w = r.w * width;
    const h = r.h * height;

    let img: HTMLImageElement | null = null;
    let tempUrl: string | null = null;
    try {
      const src = useFullResolution ? URL.createObjectURL(photo.file) : photo.previewUrl;
      if (useFullResolution) tempUrl = src;
      img = await loadHtmlImage(src);
    } catch {
      onProgress?.(i + 1, ordered.length);
      continue;
    }

    ctx.save();
    if (r.rotation) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(r.rotation);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }

    if (settings.shadowIntensity > 0) {
      ctx.shadowColor = `rgba(0,0,0,${Math.min(0.8, settings.shadowIntensity)})`;
      ctx.shadowBlur = 14 * scaleFactor * settings.shadowIntensity;
      ctx.shadowOffsetY = 4 * scaleFactor * settings.shadowIntensity;
    }

    drawRoundedRect(ctx, x, y, w, h, radius);
    ctx.fillStyle = '#0f1117';
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, radius);
    ctx.clip();

    const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const boxAspect = w / Math.max(1, h);

    if (settings.cropMode === 'cover') {
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (imgAspect > boxAspect) {
        sw = img.naturalHeight * boxAspect;
        sx = (img.naturalWidth - sw) * photo.cropX;
      } else {
        sh = img.naturalWidth / boxAspect;
        sy = (img.naturalHeight - sh) * photo.cropY;
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    } else {
      let dw = w, dh = h, dx = x, dy = y;
      if (imgAspect > boxAspect) {
        dh = w / imgAspect;
        dy = y + (h - dh) / 2;
      } else {
        dw = h * imgAspect;
        dx = x + (w - dw) / 2;
      }
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    ctx.restore();

    if (borderWidth > 0) {
      drawRoundedRect(ctx, x, y, w, h, radius);
      ctx.strokeStyle = settings.borderColor;
      ctx.lineWidth = borderWidth;
      ctx.stroke();
    }

    ctx.restore();

    if (tempUrl) URL.revokeObjectURL(tempUrl);
    onProgress?.(i + 1, ordered.length);
  }

  if (settings.watermarkText.trim()) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, settings.watermarkOpacity));
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 ${Math.round(22 * scaleFactor)}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      settings.watermarkText.trim(),
      width - settings.padding * scaleFactor - 8 * scaleFactor,
      height - settings.padding * scaleFactor - 6 * scaleFactor
    );
    ctx.restore();
  }
}
