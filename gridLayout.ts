import { NormalizedRect, PhotoItem } from './types';

export function buildGridLayout(
  photos: PhotoItem[],
  area: { x: number; y: number; w: number; h: number },
  gapX: number,
  gapY: number,
  canvasAspect: number
): NormalizedRect[] {
  const n = photos.length;
  if (n === 0) return [];

  const areaAspect = (area.w * canvasAspect) / area.h;
  const cols = Math.max(1, Math.round(Math.sqrt(n * areaAspect)));
  const rows = Math.ceil(n / cols);

  const rowH = (area.h - gapY * Math.max(0, rows - 1)) / rows;
  const rects: NormalizedRect[] = [];

  let index = 0;
  for (let r = 0; r < rows; r++) {
    const remaining = n - index;
    const colsInRow = r === rows - 1 ? remaining : cols;
    const cellW = (area.w - gapX * Math.max(0, colsInRow - 1)) / colsInRow;
    const y = area.y + r * (rowH + gapY);

    for (let c = 0; c < colsInRow; c++) {
      const photo = photos[index++];
      if (!photo) break;
      rects.push({
        photoId: photo.id,
        x: area.x + c * (cellW + gapX),
        y,
        w: cellW,
        h: rowH,
      });
    }
  }

  return rects;
}
