'use client';

import { Download, Layers, PlusCircle } from 'lucide-react';

interface HeaderProps {
  onNewProject: () => void;
  onOpenExport: () => void;
  hasPhotos: boolean;
}

export default function Header({ onNewProject, onOpenExport, hasPhotos }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-charcoal-700 bg-charcoal-900/95 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500 text-white shadow-md">
          <Layers className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
            AutoCollage Studio
          </h1>
          <p className="hidden text-[11px] text-slate-400 sm:block">
            Local, high-resolution marketplace collage engine
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onNewProject}
          className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal-600 bg-charcoal-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-charcoal-700"
        >
          <PlusCircle className="h-4 w-4" />
          <span className="hidden sm:inline">New Project</span>
        </button>
        <button
          type="button"
          onClick={onOpenExport}
          disabled={!hasPhotos}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-accent-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
