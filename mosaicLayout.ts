import { NormalizedRect, PhotoItem } from './types';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildMosaicLayout(
  photos: PhotoItem[],
  area: { x: number; y: number; w: number; h: number },
  gapX: number,
  gapY: number,
  seed: number,
  canvasAspect: number
): NormalizedRect[] {
  const n = photos.length;
  if (n === 0) return [];
  if (n === 1) {
    return [{ photoId: photos[0].id, x: area.x, y: area.y, w: area.w, h: area.h }];
  }

  const rand = seededRandom(seed * 997 + 13);
  const targetRows = Math.max(1, Math.round(Math.sqrt(n / Math.max(0.4, canvasAspect))));
  const rows: PhotoItem[][] = [];

  let i = 0;
  let remainingRows = targetRows;
  while (i < n) {
    const remaining = n - i;
    if (remainingRows <= 1) {
      rows.push(photos.slice(i));
      break;
    }
    const avg = remaining / remainingRows;
    const jitter = Math.round((rand() - 0.5) * Math.max(1, avg * 0.7));
    const count = Math.max(1, Math.min(remaining - (remainingRows - 1), Math.round(avg) + jitter));
    rows.push(photos.slice(i, i + count));
    i += count;
    remainingRows--;
  }

  const weights = rows.map((row) => {
    const sumAspect = row.reduce((acc, p) => acc + Math.max(0.5, Math.min(2.2, p.aspectRatio)), 0);
    return 1 / Math.max(0.8, sumAspect);
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const availH = area.h - gapY * (rows.length - 1);

  const rects: NormalizedRect[] = [];
  let y = area.y;

  rows.forEach((row, rIdx) => {
    const rowH = availH * (weights[rIdx] / totalWeight);
    const totalAspect = row.reduce(
      (acc, p) => acc + Math.max(0.5, Math.min(2.2, p.aspectRatio)),
      0
    );
    const availW = area.w - gapX * (row.length - 1);
    let x = area.x;

    row.forEach((photo) => {
      const a = Math.max(0.5, Math.min(2.2, photo.aspectRatio));
      const w = availW * (a / totalAspect);
      rects.push({ photoId: photo.id, x, y, w, h: rowH });
      x += w + gapX;
    });

    y += rowH + gapY;
  });

  return rects;
}
