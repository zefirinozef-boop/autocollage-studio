'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';

interface UploadPanelProps {
  count: number;
  maxPhotos: number;
  isProcessing: boolean;
  progress: { done: number; total: number } | null;
  onFilesSelected: (files: File[]) => void;
  onClearAll: () => void;
}

export default function UploadPanel({
  count,
  maxPhotos,
  isProcessing,
  progress,
  onFilesSelected,
  onClearAll,
}: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) onFilesSelected(files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border-2 border-dashed p-4 transition ${
        dragging
          ? 'border-accent-400 bg-accent-500/10'
          : 'border-charcoal-600 bg-charcoal-800/70'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/heic,.heic,.heif"
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          if (files.length) onFilesSelected(files);
          e.target.value = '';
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">
            Photos ({count} / {maxPhotos})
          </p>
          <p className="text-xs text-slate-400">
            JPG, PNG, WebP (HEIC if supported). Processed privately in your browser.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {count > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1 rounded-lg border border-charcoal-600 px-2.5 py-2 text-xs text-slate-300 hover:bg-charcoal-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
          <button
            type="button"
            disabled={isProcessing || count >= maxPhotos}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent-400 disabled:opacity-50"
          >
            <ImagePlus className="h-4 w-4" />
            Add Photos
          </button>
        </div>
      </div>

      {isProcessing && progress && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[11px] text-slate-300">
            <span>Decoding thumbnails...</span>
            <span>
              {progress.done} / {progress.total}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-charcoal-700">
            <div
              className="h-full bg-accent-400 transition-all"
              style={{ width: `${(progress.done / Math.max(1, progress.total)) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
