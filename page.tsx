'use client';

import { useEffect, useMemo, useState } from 'react';
import Header from '@/components/Header';
import UploadPanel from '@/components/UploadPanel';
import PhotoGallery from '@/components/PhotoGallery';
import CanvasPreview from '@/components/CanvasPreview';
import SettingsPanel from '@/components/SettingsPanel';
import ExportPanel from '@/components/ExportPanel';
import { CollageSettings, DEFAULT_SETTINGS, PhotoItem } from '@/lib/types';
import { computeLayout, shufflePhotos } from '@/lib/layoutEngine';
import { processUploadedFiles, revokePhotoUrls } from '@/lib/imageProcessor';

const MAX_PHOTOS = 200;

export default function HomePage() {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [settings, setSettings] = useState<CollageSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<CollageSettings[]>([]);
  const [future, setFuture] = useState<CollageSettings[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    return () => revokePhotoUrls(photos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rects = useMemo(() => computeLayout(photos, settings), [photos, settings]);

  const updateSettings = (patch: Partial<CollageSettings>) => {
    setHistory((h) => [...h.slice(-19), settings]);
    setFuture([]);
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleFilesSelected = async (files: File[]) => {
    setIsProcessing(true);
    setErrors([]);
    setProgress({ done: 0, total: files.length });

    const { items, errors: errs } = await processUploadedFiles(
      files,
      photos.length,
      MAX_PHOTOS,
      (done, total) => setProgress({ done, total })
    );

    if (items.length > 0) {
      setPhotos((prev) => [...prev, ...items]);
    }
    if (errs.length > 0) setErrors(errs);
    setIsProcessing(false);
    setProgress(null);
  };

  const handleRemove = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) revokePhotoUrls([target]);
      return prev.filter((p) => p.id !== id);
    });
    if (settings.heroPhotoId === id) {
      updateSettings({ heroPhotoId: null });
    }
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    setPhotos((prev) => {
      const next = [...prev];
      const swapIdx = index + direction;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[index], next[swapIdx]] = [next[swapIdx], next[index]];
      return next;
    });
  };

  const handleClearAll = () => {
    revokePhotoUrls(photos);
    setPhotos([]);
    setErrors([]);
    updateSettings({ heroPhotoId: null });
  };

  const handleNewProject = () => {
    handleClearAll();
    setSettings(DEFAULT_SETTINGS);
    setHistory([]);
    setFuture([]);
  };

  const handleShuffle = () => {
    const nextSeed = settings.seed + 1;
    setPhotos((prev) => shufflePhotos(prev, nextSeed));
    updateSettings({ seed: nextSeed });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setFuture((f) => [settings, ...f]);
    setHistory((h) => h.slice(0, -1));
    setSettings(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h, settings]);
    setFuture((f) => f.slice(1));
    setSettings(next);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        onNewProject={handleNewProject}
        onOpenExport={() => setExportOpen(true)}
        hasPhotos={photos.length > 0}
      />

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[360px_1fr_320px]">
        <section className="space-y-3">
          <UploadPanel
            count={photos.length}
            maxPhotos={MAX_PHOTOS}
            isProcessing={isProcessing}
            progress={progress}
            onFilesSelected={handleFilesSelected}
            onClearAll={handleClearAll}
          />

          {errors.length > 0 && (
            <div className="space-y-1 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200">
              {errors.map((err, i) => (
                <p key={i}>• {err}</p>
              ))}
            </div>
          )}

          <PhotoGallery
            photos={photos}
            heroPhotoId={settings.heroPhotoId}
            onSelectHero={(heroPhotoId) => updateSettings({ heroPhotoId })}
            onRemove={handleRemove}
            onMove={handleMove}
          />
        </section>

        <section>
          <CanvasPreview
            photos={photos}
            rects={rects}
            settings={settings}
            onGenerate={() => updateSettings({ seed: settings.seed + 1 })}
            onShuffle={handleShuffle}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={history.length > 0}
            canRedo={future.length > 0}
          />
        </section>

        <section>
          <SettingsPanel
            settings={settings}
            onChange={updateSettings}
            onReset={() => updateSettings(DEFAULT_SETTINGS)}
          />
        </section>
      </main>

      <ExportPanel
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        photos={photos}
        rects={rects}
        settings={settings}
      />
    </div>
  );
}
