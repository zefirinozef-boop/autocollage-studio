'use client';

import { LayoutStyle } from '@/lib/types';

const LAYOUTS: { id: LayoutStyle; label: string; desc: string }[] = [
  { id: 'catalog', label: 'Marketplace Catalog', desc: 'Hero + strip + rows' },
  { id: 'mosaic', label: 'Smart Mosaic', desc: 'Aspect-packed rows' },
  { id: 'grid', label: 'Uniform Grid', desc: 'Balanced equal tiles' },
  { id: 'masonry', label: 'Pinterest Style', desc: 'Column masonry' },
  { id: 'scrapbook', label: 'Scrapbook', desc: 'Layered & rotated' },
  { id: 'featured', label: 'Featured Collection', desc: 'Multi-hero + grid' },
];

export default function LayoutSelector({
  value,
  onChange,
}: {
  value: LayoutStyle;
  onChange: (style: LayoutStyle) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {LAYOUTS.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => onChange(l.id)}
          className={`rounded-xl border px-3 py-2 text-left transition ${
            value === l.id
              ? 'border-accent-400 bg-accent-500/20 text-white'
              : 'border-charcoal-600 bg-charcoal-800 text-slate-300 hover:bg-charcoal-700'
          }`}
        >
          <div className="text-xs font-semibold">{l.label}</div>
          <div className="text-[10px] text-slate-400">{l.desc}</div>
        </button>
      ))}
    </div>
  );
}
