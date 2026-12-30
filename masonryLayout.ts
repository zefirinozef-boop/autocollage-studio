import { NormalizedRect, PhotoItem } from './types';

export function buildMasonryLayout(
  photos: PhotoItem[],
  area: { x: number; y: number; w: number; h: number },
  gapX: number,
  gapY: number,
  canvasAspect: number
): NormalizedRect[] {
  const n = photos.length;
  if (n === 0) return [];

  const areaAspect = (area.w * canvasAspect) / area.h;
  const cols = Math.max(2, Math.min(12, Math.round(Math.sqrt(n * areaAspect * 1.15))));
  const colW = (area.w - gapX * (cols - 1)) / cols;
  const colHeights = new Array<number>(cols).fill(0);

  const raw: { photoId: string; col: number; y: number; h: number }[] = [];

  for (const photo of photos) {
    let minCol = 0;
    for (let c = 1; c < cols; c++) {
      if (colHeights[c] < colHeights[minCol]) minCol = c;
    }
    const aspect = Math.max(0.55, Math.min(1.85, photo.aspectRatio));
    const h = (colW * canvasAspect) / aspect;
    raw.push({
      photoId: photo.id,
      col: minCol,
      y: colHeights[minCol],
      h,
    });
    colHeights[minCol] += h + gapY;
  }

  const maxColH = Math.max(...colHeights) - gapY;
  const scaleY = maxColH > 0 ? area.h / maxColH : 1;

  const finalCols = new Array<number>(cols).fill(0);
  raw.forEach((item) => {
    finalCols[item.col] = Math.max(finalCols[item.col], item.y + item.h);
  });

  return raw.map((item) => {
    const colTotal = finalCols[item.col] || maxColH || 1;
    const colScale = area.h / colTotal;
    const usedScale = Math.min(colScale, scaleY * 1.6);
    return {
      photoId: item.photoId,
      x: area.x + item.col * (colW + gapX),
      y: area.y + item.y * usedScale,
      w: colW,
      h: Math.max(0.01, item.h * usedScale),
    };
  });
}
