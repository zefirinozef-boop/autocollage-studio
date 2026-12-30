'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Shuffle, Sparkles, Undo2, Redo2 } from 'lucide-react';
import {
  CollageSettings,
  NormalizedRect,
  PhotoItem,
  getAspectDimensions,
} from '@/lib/types';
import { renderCollageToCanvas } from '@/lib/canvasRenderer';

interface CanvasPreviewProps {
  photos: PhotoItem[];
  rects: NormalizedRect[];
  settings: CollageSettings;
  onGenerate: () => void;
  onShuffle: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export default function CanvasPreview({
  photos,
  rects,
  settings,
  onGenerate,
  onShuffle,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: CanvasPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || photos.length === 0) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setRendering(true);
      try {
        const { width, height } = getAspectDimensions(
          settings.aspectRatio,
          settings.customWidth,
          settings.customHeight,
          540
        );
        await renderCollageToCanvas(canvas, photos, rects, settings, {
          width,
          height,
          useFullResolution: false,
          signal: controller.signal,
        });
      } finally {
        if (!controller.signal.aborted) setRendering(false);
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [photos, rects, settings]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onGenerate}
          disabled={photos.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-400 disabled:opacity-40"
        >
          <Sparkles className="h-4 w-4" />
          Generate Collage
        </button>
        <button
          type="button"
          onClick={onShuffle}
          disabled={photos.length < 2}
          className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal-600 bg-charcoal-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-charcoal-700 disabled:opacity-40"
        >
          <Shuffle className="h-4 w-4" />
          Shuffle Layout
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="rounded-lg border border-charcoal-600 bg-charcoal-800 p-2 text-slate-200 hover:bg-charcoal-700 disabled:opacity-30"
          title="Undo"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className="rounded-lg border border-charcoal-600 bg-charcoal-800 p-2 text-slate-200 hover:bg-charcoal-700 disabled:opacity-30"
          title="Redo"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      <div className="relative flex min-h-[360px] w-full items-center justify-center rounded-2xl border border-charcoal-700 bg-charcoal-950 p-4">
        {photos.length === 0 ? (
          <p className="max-w-xs text-center text-sm text-slate-400">
            Select up to 200 photos to generate your high-resolution marketplace collage.
          </p>
        ) : (
          <>
            <canvas
              ref={canvasRef}
              className="max-h-[72vh] w-auto max-w-full rounded-lg shadow-2xl"
            />
            {rendering && (
              <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-[11px] text-white">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating preview...
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
