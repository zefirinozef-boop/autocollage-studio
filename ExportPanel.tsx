'use client';

import { useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import {
  CollageSettings,
  ExportFormat,
  ExportOptions,
  NormalizedRect,
  PhotoItem,
} from '@/lib/types';
import { exportCollageImage } from '@/lib/exportImage';

interface ExportPanelProps {
  open: boolean;
  onClose: () => void;
  photos: PhotoItem[];
  rects: NormalizedRect[];
  settings: CollageSettings;
}

export default function ExportPanel({
  open,
  onClose,
  photos,
  rects,
  settings,
}: ExportPanelProps) {
  const [format, setFormat] = useState<ExportFormat>('image/jpeg');
  const [resolutionKey, setResolutionKey] =
    useState<ExportOptions['resolutionKey']>('1080');
  const [quality, setQuality] = useState(0.92);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    setProgress({ done: 0, total: photos.length });
    try {
      await exportCollageImage(
        photos,
        rects,
        settings,
        { format, quality, resolutionKey },
        (done, total) => setProgress({ done, total })
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-charcoal-600 bg-charcoal-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Export Collage</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Format</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'image/jpeg' as ExportFormat, label: 'JPG' },
                { id: 'image/png' as ExportFormat, label: 'PNG' },
                { id: 'image/webp' as ExportFormat, label: 'WebP' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormat(f.id)}
                  className={`rounded-lg border py-2 text-xs font-semibold ${
                    format === f.id
                      ? 'border-accent-400 bg-accent-500 text-white'
                      : 'border-charcoal-600 bg-charcoal-800 text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Resolution (short side base)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: '720' as const, label: '720 × 1280 (HD)' },
                { id: '1080' as const, label: '1080 × 1920 (Full HD)' },
                { id: '1440' as const, label: '1440 × 2560 (2K)' },
                { id: '2160' as const, label: '2160 × 3840 (4K)' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setResolutionKey(r.id)}
                  className={`rounded-lg border px-2 py-2 text-xs font-medium ${
                    resolutionKey === r.id
                      ? 'border-accent-400 bg-accent-500 text-white'
                      : 'border-charcoal-600 bg-charcoal-800 text-slate-300'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {format !== 'image/png' && (
            <div>
              <div className="mb-1 flex justify-between text-xs text-slate-300">
                <span>Quality</span>
                <span>{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.02}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </div>
          )}

          {error && <p className="rounded-lg bg-red-950/60 p-2 text-xs text-red-300">{error}</p>}

          <button
            type="button"
            disabled={exporting || photos.length === 0}
            onClick={handleExport}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-500 py-2.5 text-sm font-semibold text-white hover:bg-accent-400 disabled:opacity-50"
          >
            {exporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Rendering {progress.done}/{progress.total}...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download Image
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
