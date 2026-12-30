'use client';

import { AspectRatioPreset, CollageSettings } from '@/lib/types';
import LayoutSelector from './LayoutSelector';

interface SettingsPanelProps {
  settings: CollageSettings;
  onChange: (patch: Partial<CollageSettings>) => void;
  onReset: () => void;
}

const ASPECTS: AspectRatioPreset[] = ['9:16', '1:1', '4:5', '3:4', '16:9', 'custom'];

export default function SettingsPanel({ settings, onChange, onReset }: SettingsPanelProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-charcoal-700 bg-charcoal-800/70 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Customize</h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-accent-300 hover:underline"
        >
          Reset Settings
        </button>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-300">Layout Style</label>
        <LayoutSelector
          value={settings.layoutStyle}
          onChange={(layoutStyle) => onChange({ layoutStyle })}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-300">Aspect Ratio</label>
        <div className="flex flex-wrap gap-1.5">
          {ASPECTS.map((ar) => (
            <button
              key={ar}
              type="button"
              onClick={() => onChange({ aspectRatio: ar })}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                settings.aspectRatio === ar
                  ? 'border-accent-400 bg-accent-500 text-white'
                  : 'border-charcoal-600 bg-charcoal-900 text-slate-300'
              }`}
            >
              {ar.toUpperCase()}
            </button>
          ))}
        </div>
        {settings.aspectRatio === 'custom' && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              type="number"
              min={200}
              max={8000}
              value={settings.customWidth}
              onChange={(e) => onChange({ customWidth: Number(e.target.value) })}
              className="rounded-lg border border-charcoal-600 bg-charcoal-900 px-2.5 py-1.5 text-xs text-white"
              placeholder="Width"
            />
            <input
              type="number"
              min={200}
              max={8000}
              value={settings.customHeight}
              onChange={(e) => onChange({ customHeight: Number(e.target.value) })}
              className="rounded-lg border border-charcoal-600 bg-charcoal-900 px-2.5 py-1.5 text-xs text-white"
              placeholder="Height"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs text-slate-300">Background</label>
          <input
            type="color"
            value={settings.backgroundColor}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="h-9 w-full cursor-pointer rounded-lg border border-charcoal-600 bg-charcoal-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-300">Border Color</label>
          <input
            type="color"
            value={settings.borderColor}
            onChange={(e) => onChange({ borderColor: e.target.value })}
            className="h-9 w-full cursor-pointer rounded-lg border border-charcoal-600 bg-charcoal-900"
          />
        </div>
      </div>

      <div className="space-y-2.5 text-xs">
        <Slider
          label="Hero Size"
          value={settings.heroSize}
          min={0.18}
          max={0.55}
          step={0.01}
          display={`${Math.round(settings.heroSize * 100)}%`}
          onChange={(heroSize) => onChange({ heroSize })}
        />
        <Slider
          label="Border Thickness"
          value={settings.borderThickness}
          min={0}
          max={16}
          step={1}
          display={`${settings.borderThickness}px`}
          onChange={(borderThickness) => onChange({ borderThickness })}
        />
        <Slider
          label="Corner Radius"
          value={settings.cornerRadius}
          min={0}
          max={32}
          step={1}
          display={`${settings.cornerRadius}px`}
          onChange={(cornerRadius) => onChange({ cornerRadius })}
        />
        <Slider
          label="Image Spacing"
          value={settings.spacing}
          min={0}
          max={32}
          step={1}
          display={`${settings.spacing}px`}
          onChange={(spacing) => onChange({ spacing })}
        />
        <Slider
          label="Canvas Padding"
          value={settings.padding}
          min={0}
          max={64}
          step={2}
          display={`${settings.padding}px`}
          onChange={(padding) => onChange({ padding })}
        />
        <Slider
          label="Shadow Intensity"
          value={settings.shadowIntensity}
          min={0}
          max={1}
          step={0.05}
          display={`${Math.round(settings.shadowIntensity * 100)}%`}
          onChange={(shadowIntensity) => onChange({ shadowIntensity })}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-300">Crop Mode</label>
        <div className="grid grid-cols-2 gap-2">
          {(['cover', 'contain'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onChange({ cropMode: mode })}
              className={`rounded-lg border py-1.5 text-xs font-medium capitalize ${
                settings.cropMode === mode
                  ? 'border-accent-400 bg-accent-500 text-white'
                  : 'border-charcoal-600 bg-charcoal-900 text-slate-300'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <input
          type="text"
          value={settings.titleText}
          onChange={(e) => onChange({ titleText: e.target.value })}
          placeholder="Optional title text..."
          className="w-full rounded-lg border border-charcoal-600 bg-charcoal-900 px-3 py-1.5 text-xs text-white placeholder-slate-500"
        />
        <input
          type="text"
          value={settings.watermarkText}
          onChange={(e) => onChange({ watermarkText: e.target.value })}
          placeholder="Optional watermark / store name..."
          className="w-full rounded-lg border border-charcoal-600 bg-charcoal-900 px-3 py-1.5 text-xs text-white placeholder-slate-500"
        />
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-slate-300">
        <span>{label}</span>
        <span className="font-mono text-[11px] text-slate-400">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-violet-500"
      />
    </div>
  );
}
