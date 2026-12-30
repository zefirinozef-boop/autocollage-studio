import {
  CollageSettings,
  NormalizedRect,
  PhotoItem,
  getAspectDimensions,
} from './types';
import { buildCatalogLayout } from './catalogLayout';
import { buildGridLayout } from './gridLayout';
import { buildMosaicLayout } from './mosaicLayout';
import { buildMasonryLayout } from './masonryLayout';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function shufflePhotos(photos: PhotoItem[], seed: number): PhotoItem[] {
  const arr = [...photos];
  const rand = seededRandom(seed * 31 + 7);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function computeLayout(
  photos: PhotoItem[],
  settings: CollageSettings
): NormalizedRect[] {
  if (photos.length === 0) return [];

  const { width, height } = getAspectDimensions(
    settings.aspectRatio,
    settings.customWidth,
    settings.customHeight,
    1080
  );
  const canvasAspect = width / height;

  const padX = settings.padding / width;
  const padY = settings.padding / height;
  const titleReserve = settings.titleText.trim() ? 0.065 : 0;

  const area = {
    x: padX,
    y: padY + titleReserve,
    w: Math.max(0.1, 1 - padX * 2),
    h: Math.max(0.1, 1 - padY * 2 - titleReserve),
  };

  const gapX = settings.spacing / width;
  const gapY = settings.spacing / height;

  switch (settings.layoutStyle) {
    case 'catalog':
      return buildCatalogLayout(
        photos,
        area,
        gapX,
        gapY,
        settings.heroPhotoId,
        settings.heroSize,
        canvasAspect
      );
    case 'mosaic':
      return buildMosaicLayout(photos, area, gapX, gapY, settings.seed, canvasAspect);
    case 'grid':
      return buildGridLayout(photos, area, gapX, gapY, canvasAspect);
    case 'masonry':
      return buildMasonryLayout(photos, area, gapX, gapY, canvasAspect);
    case 'scrapbook': {
      const base = buildGridLayout(photos, area, gapX * 0.6, gapY * 0.6, canvasAspect);
      const rand = seededRandom(settings.seed * 73 + 5);
      return base.map((r, idx) => ({
        ...r,
        rotation: (rand() - 0.5) * 0.14,
        zIndex: idx,
        x: Math.max(0, Math.min(1 - r.w, r.x + (rand() - 0.5) * 0.012)),
        y: Math.max(0, Math.min(1 - r.h, r.y + (rand() - 0.5) * 0.012)),
      }));
    }
    case 'featured': {
      if (photos.length <= 3) {
        return buildCatalogLayout(
          photos,
          area,
          gapX,
          gapY,
          settings.heroPhotoId,
          settings.heroSize,
          canvasAspect
        );
      }
      const featuredCount = Math.min(3, Math.max(2, Math.floor(photos.length * 0.12)));
      const featured = photos.slice(0, featuredCount);
      const rest = photos.slice(featuredCount);

      const topH = area.h * Math.max(0.22, Math.min(0.48, settings.heroSize));
      const topW = (area.w - gapX * (featured.length - 1)) / featured.length;

      const rects: NormalizedRect[] = featured.map((p, idx) => ({
        photoId: p.id,
        x: area.x + idx * (topW + gapX),
        y: area.y,
        w: topW,
        h: topH,
        isHero: true,
      }));

      rects.push(
        ...buildGridLayout(
          rest,
          { x: area.x, y: area.y + topH + gapY, w: area.w, h: area.h - topH - gapY },
          gapX,
          gapY,
          canvasAspect
        )
      );
      return rects;
    }
  }
}
