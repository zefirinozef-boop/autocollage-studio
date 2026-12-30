'use client';

import { ArrowLeft, ArrowRight, Crown, X } from 'lucide-react';
import { PhotoItem } from '@/lib/types';

interface PhotoGalleryProps {
  photos: PhotoItem[];
  heroPhotoId: string | null;
  onSelectHero: (id: string) => void;
  onRemove: (id: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
}

export default function PhotoGallery({
  photos,
  heroPhotoId,
  onSelectHero,
  onRemove,
  onMove,
}: PhotoGalleryProps) {
  if (photos.length === 0) return null;

  const activeHeroId = heroPhotoId ?? photos[0]?.id;

  return (
    <div className="max-h-64 overflow-y-auto rounded-2xl border border-charcoal-700 bg-charcoal-800/60 p-2.5">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {photos.map((photo, idx) => {
          const isHero = photo.id === activeHeroId;
          return (
            <div
              key={photo.id}
              className={`group relative aspect-square overflow-hidden rounded-lg border ${
                isHero ? 'border-amber-400 ring-1 ring-amber-400' : 'border-charcoal-600'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.thumbUrl}
                alt={photo.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />

              <button
                type="button"
                title="Remove photo"
                onClick={() => onRemove(photo.id)}
                className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white hover:bg-red-600"
              >
                <X className="h-3 w-3" />
              </button>

              <button
                type="button"
                title="Set as hero image"
                onClick={() => onSelectHero(photo.id)}
                className={`absolute left-1 top-1 rounded-full p-0.5 ${
                  isHero ? 'bg-amber-400 text-black' : 'bg-black/60 text-white hover:bg-amber-400 hover:text-black'
                }`}
              >
                <Crown className="h-3 w-3" />
              </button>

              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 px-1 py-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onMove(idx, -1)}
                  className="text-white disabled:opacity-30"
                >
                  <ArrowLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === photos.length - 1}
                  onClick={() => onMove(idx, 1)}
                  className="text-white disabled:opacity-30"
                >
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
