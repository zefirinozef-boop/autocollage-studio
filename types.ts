export type LayoutStyle =
  | 'catalog'
  | 'mosaic'
  | 'grid'
  | 'masonry'
  | 'scrapbook'
  | 'featured';

export type AspectRatioPreset =
  | '9:16'
  | '1:1'
  | '4:5'
  | '3:4'
  | '16:9'
  | 'custom';

export type CropMode = 'cover' | 'contain';
export type ExportFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface PhotoItem {
  id: string;
  file: File;
  name: string;
  width: number;
  height: number;
  aspectRatio: number;
  thumbUrl: string;
  previewUrl: string;
  cropX: number; // 0..1 focal point X
  cropY: number; // 0..1 focal point Y
}

export interface NormalizedRect {
  photoId: string;
  x: number; // 0..1 relative to canvas width
  y: number; // 0..1 relative to canvas height
  w: number; // 0..1
  h: number; // 0..1
  rotation?: number; // radians (used in scrapbook)
  zIndex?: number;
  isHero?: boolean;
}

export interface CollageSettings {
  layoutStyle: LayoutStyle;
  aspectRatio: AspectRatioPreset;
  customWidth: number;
  customHeight: number;
  backgroundColor: string;
  borderColor: string;
  borderThickness: number; // px at 1080 base width
  cornerRadius: number; // px at 1080 base width
  spacing: number; // px at 1080 base width
  padding: number; // px at 1080 base width
  heroSize: number; // 0.20 .. 0.55 fraction of inner height
  cropMode: CropMode;
  shadowIntensity: number; // 0..1
  titleText: string;
  titleColor: string;
  watermarkText: string;
  watermarkOpacity: number; // 0..1
  seed: number;
  heroPhotoId: string | null;
}

export interface ExportOptions {
  format: ExportFormat;
  quality: number; // 0.1 .. 1.0
  resolutionKey: '720' | '1080' | '1440' | '2160';
}

export const DEFAULT_SETTINGS: CollageSettings = {
  layoutStyle: 'catalog',
  aspectRatio: '9:16',
  customWidth: 1080,
  customHeight: 1920,
  backgroundColor: '#5b0e0e',
  borderColor: '#f5b942',
  borderThickness: 3,
  cornerRadius: 6,
  spacing: 8,
  padding: 16,
  heroSize: 0.34,
  cropMode: 'cover',
  shadowIntensity: 0.35,
  titleText: '',
  titleColor: '#ffffff',
  watermarkText: '',
  watermarkOpacity: 0.65,
  seed: 1,
  heroPhotoId: null,
};

export function getAspectDimensions(
  preset: AspectRatioPreset,
  customWidth: number,
  customHeight: number,
  baseShortSide = 1080
): { width: number; height: number } {
  switch (preset) {
    case '9:16':
      return { width: baseShortSide, height: Math.round((baseShortSide * 16) / 9) };
    case '1:1':
      return { width: baseShortSide, height: baseShortSide };
    case '4:5':
      return { width: baseShortSide, height: Math.round((baseShortSide * 5) / 4) };
    case '3:4':
      return { width: baseShortSide, height: Math.round((baseShortSide * 4) / 3) };
    case '16:9':
      return { width: Math.round((baseShortSide * 16) / 9), height: baseShortSide };
    case 'custom': {
      const w = Math.max(200, Math.min(8000, Math.round(customWidth || 1080)));
      const h = Math.max(200, Math.min(8000, Math.round(customHeight || 1920)));
      const scale = baseShortSide / Math.min(w, h);
      return { width: Math.round(w * scale), height: Math.round(h * scale) };
    }
  }
}
