import { NormalizedRect, PhotoItem } from './types';
import { buildGridLayout } from './gridLayout';

export function buildCatalogLayout(
  photos: PhotoItem[],
  area: { x: number; y: number; w: number; h: number },
  gapX: number,
  gapY: number,
  heroPhotoId: string | null,
  heroSizeFraction: number,
  canvasAspect: number
): NormalizedRect[] {
  const n = photos.length;
  if (n === 0) return [];
  if (n === 1) {
    return [{ photoId: photos[0].id, x: area.x, y: area.y, w: area.w, h: area.h, isHero: true }];
  }

  const heroIdx = Math.max(
    0,
    heroPhotoId ? photos.findIndex((p) => p.id === heroPhotoId) : 0
  );
  const hero = photos[heroIdx];
  const rest = photos.filter((_, i) => i !== heroIdx);

  const clampedHero = Math.max(0.18, Math.min(0.55, heroSizeFraction));
  const heroH = Math.min(area.h * 0.65, area.h * clampedHero);

  const rects: NormalizedRect[] = [
    {
      photoId: hero.id,
      x: area.x,
      y: area.y,
      w: area.w,
      h: heroH,
      isHero: true,
    },
  ];

  const remainingY = area.y + heroH + gapY;
  const remainingH = Math.max(0.05, area.h - heroH - gapY);

  if (rest.length <= 6) {
    rects.push(
      ...buildGridLayout(
        rest,
        { x: area.x, y: remainingY, w: area.w, h: remainingH },
        gapX,
        gapY,
        canvasAspect
      )
    );
    return rects;
  }

  const stripCount = Math.min(
    Math.max(4, Math.round(Math.sqrt(rest.length) * 1.4)),
    Math.min(12, Math.floor(rest.length * 0.35))
  );
  const stripPhotos = rest.slice(0, stripCount);
  const gridPhotos = rest.slice(stripCount);

  const stripH = remainingH * 0.14;
  const stripW = (area.w - gapX * (stripPhotos.length - 1)) / stripPhotos.length;

  stripPhotos.forEach((photo, idx) => {
    rects.push({
      photoId: photo.id,
      x: area.x + idx * (stripW + gapX),
      y: remainingY,
      w: stripW,
      h: stripH,
    });
  });

  const gridY = remainingY + stripH + gapY;
  const gridH = Math.max(0.05, remainingH - stripH - gapY);

  rects.push(
    ...buildGridLayout(
      gridPhotos,
      { x: area.x, y: gridY, w: area.w, h: gridH },
      gapX,
      gapY,
      canvasAspect
    )
  );

  return rects;
}
