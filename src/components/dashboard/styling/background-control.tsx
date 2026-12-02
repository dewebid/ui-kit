import * as React from 'react';
import { Icon } from '../../../lib/icon';
import { cn } from '../../../lib/utils';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { SelectGroup, RangeSlider } from '../../ui/form';
import { Select } from '../../ui/form-advanced';
import { ColorControl } from './color-control';
import {
  BackgroundColorControl,
  DEFAULT_GRADIENT_PRESETS,
  type ColorPresetItem,
  type GradientPresetItem,
} from './background-color-control';

export interface BackgroundValue {
  colorMode?: 'none' | 'solid' | 'gradient';
  color?: string;
  gradientType?: 'linear' | 'radial';
  gradientAngle?: number;
  gradientFrom?: string;
  gradientTo?: string;

  hasImage?: boolean;
  imageUrl?: string;
  imageFit?: 'cover' | 'contain' | 'auto';
  imagePosition?: string;
  imageRepeat?: 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';
  imageAttachment?: 'scroll' | 'fixed';
  overlayOpacity?: number;

  hasPattern?: boolean;
  patternType?: 'none' | 'grid' | 'dots' | 'diagonal' | 'mesh';
  patternColor?: string;
  patternSize?: 'sm' | 'md' | 'lg';
  patternOpacity?: number;
}

export interface BackgroundControlProps {
  value?: BackgroundValue;
  onChange?: (val: BackgroundValue, computedStyle: React.CSSProperties) => void;
  label?: React.ReactNode;
  subtitle?: React.ReactNode;
  colorPresets?: ColorPresetItem[];
  gradientPresets?: GradientPresetItem[];
  disabled?: boolean;
  className?: string;
}

export const GRADIENT_PRESETS = DEFAULT_GRADIENT_PRESETS;

export const SAMPLE_IMAGES = [
  { name: 'Landscape Alam', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Gradien Modern', url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Gelap / Tekstur', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Arsitektur Minimalis', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80' },
];

/**
 * Format BackgroundValue menjadi CSS Properties yang bisa langsung dipasang ke inline style.
 */
export function formatBackgroundCSS(bg?: BackgroundValue): React.CSSProperties {
  if (!bg) return {};

  const style: React.CSSProperties = {};
  const layers: string[] = [];

  // 1. Overlay tint
  if (bg.hasImage && bg.imageUrl && (bg.overlayOpacity ?? 0) > 0) {
    const opacity = (bg.overlayOpacity ?? 0) / 100;
    layers.push(`linear-gradient(rgba(0,0,0,${opacity}), rgba(0,0,0,${opacity}))`);
  }

  // 2. Pattern Layer
  if (bg.hasPattern && bg.patternType && bg.patternType !== 'none') {
    const pColor = bg.patternColor || 'currentColor';
    const scale = bg.patternSize === 'sm' ? 16 : bg.patternSize === 'lg' ? 32 : 24;
    if (bg.patternType === 'dots') {
      layers.push(`radial-gradient(${pColor} 1.5px, transparent 1.5px)`);
    } else if (bg.patternType === 'grid') {
      layers.push(`linear-gradient(to right, ${pColor} 1px, transparent 1px), linear-gradient(to bottom, ${pColor} 1px, transparent 1px)`);
    } else if (bg.patternType === 'diagonal') {
      layers.push(`repeating-linear-gradient(45deg, ${pColor} 0, ${pColor} 1px, transparent 0, transparent ${scale}px)`);
    } else if (bg.patternType === 'mesh') {
      layers.push(`repeating-linear-gradient(45deg, ${pColor} 0, ${pColor} 1px, transparent 0, transparent ${scale}px), repeating-linear-gradient(-45deg, ${pColor} 0, ${pColor} 1px, transparent 0, transparent ${scale}px)`);
    }
  }

  // 3. Image Layer
  if (bg.hasImage && bg.imageUrl) {
    layers.push(`url(${bg.imageUrl})`);
    style.backgroundSize = bg.imageFit || 'cover';
    style.backgroundPosition = bg.imagePosition || 'center';
    style.backgroundRepeat = bg.imageRepeat || 'no-repeat';
    style.backgroundAttachment = bg.imageAttachment || 'scroll';
  }

  // 4. Color / Gradient Layer
  if (bg.colorMode === 'gradient') {
    const from = bg.gradientFrom || '#4f46e5';
    const to = bg.gradientTo || '#06b6d4';
    if (bg.gradientType === 'radial') {
      layers.push(`radial-gradient(circle, ${from}, ${to})`);
    } else {
      layers.push(`linear-gradient(${bg.gradientAngle ?? 135}deg, ${from}, ${to})`);
    }
  } else if (bg.colorMode === 'solid' && bg.color) {
    style.backgroundColor = bg.color;
  }

  if (layers.length > 0) {
    style.backgroundImage = layers.join(', ');
  }

  return style;
}

/**
 * Komponen Dashboard Compound untuk Pengaturan Multi-Layer Background (Warna, Gambar, dan Pola Latar).
 */
export const BackgroundControl: React.FC<BackgroundControlProps> = ({
  value,
  onChange,
  label = 'Background',
  subtitle = 'Kombinasikan warna, gradien, gambar, dan pola latar.',
  colorPresets,
  gradientPresets,
  disabled = false,
  className = '',
}) => {
  const state: BackgroundValue = React.useMemo(() => {
    return {
      colorMode: value?.colorMode || 'none',
      color: value?.color,
      gradientType: value?.gradientType || 'linear',
      gradientAngle: value?.gradientAngle ?? 135,
      gradientFrom: value?.gradientFrom || '#4f46e5',
      gradientTo: value?.gradientTo || '#06b6d4',

      hasImage: Boolean(value?.hasImage),
      imageUrl: value?.imageUrl,
      imageFit: value?.imageFit || 'cover',
      imagePosition: value?.imagePosition || 'center',
      imageRepeat: value?.imageRepeat || 'no-repeat',
      imageAttachment: value?.imageAttachment || 'scroll',
      overlayOpacity: value?.overlayOpacity ?? 0,

      hasPattern: Boolean(value?.hasPattern),
      patternType: value?.patternType || 'none',
      patternColor: value?.patternColor || 'rgba(0,0,0,0.15)',
      patternSize: value?.patternSize || 'md',
      patternOpacity: value?.patternOpacity ?? 15,
    };
  }, [value]);

  const [activeTab, setActiveTab] = React.useState<'color' | 'image' | 'pattern'>('color');

  const triggerChange = (next: BackgroundValue) => {
    if (onChange) {
      onChange(next, formatBackgroundCSS(next));
    }
  };

  const update = (patch: Partial<BackgroundValue>) => {
    triggerChange({
      ...state,
      ...patch,
    });
  };

  const handleReset = () => {
    const empty: BackgroundValue = {
      colorMode: 'none',
      color: undefined,
      hasImage: false,
      imageUrl: undefined,
      hasPattern: false,
      patternType: 'none',
    };
    triggerChange(empty);
  };

  const hasActiveConfig =
    (state.colorMode && state.colorMode !== 'none') ||
    (state.hasImage && Boolean(state.imageUrl)) ||
    (state.hasPattern && state.patternType !== 'none');

  return (
    <div className={cn('space-y-3', className)}>
      {/* Header Label & Tombol Reset */}
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs font-bold text-[color:var(--color-foreground)] flex items-center gap-1.5">
            <Icon name="palette" size={13} className="text-primary" />
            <span>{label}</span>
            {hasActiveConfig && (
              <span className="px-1.5 py-0.2 text-[9.5px] font-semibold rounded-full bg-primary/10 text-primary">
                Aktif
              </span>
            )}
          </label>
          {subtitle && (
            <p className="text-[10.5px] text-[color:var(--color-text-muted)] mt-0.5">{subtitle}</p>
          )}
        </div>

        {hasActiveConfig && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            color="default"
            onClick={handleReset}
            disabled={disabled}
            title="Reset ke transparan"
            className="h-6 px-2 gap-1 text-[11px] shrink-0"
          >
            <Icon name="rotateCcw" size={12} className="shrink-0" />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {/* Tab Navigasi: Warna | Gambar | Pola */}
      <SelectGroup
        fullWidth={true}
        size="sm"
        value={activeTab}
        onChange={(val) => setActiveTab(val as any)}
        options={[
          { label: 'Warna', value: 'color' },
          { label: 'Gambar', value: 'image' },
          { label: 'Pola', value: 'pattern' },
        ]}
      />

      {/* PANEL 1: WARNA & GRADIEN */}
      {activeTab === 'color' && (
        <div className="p-3 rounded-lg border border-[color:var(--color-border)]/70 bg-[color:var(--color-surface)]">
          <BackgroundColorControl
            value={{
              colorMode: state.colorMode,
              color: state.color,
              gradientType: state.gradientType,
              gradientAngle: state.gradientAngle,
              gradientFrom: state.gradientFrom,
              gradientTo: state.gradientTo,
            }}
            onChange={(colorVal) => update(colorVal)}
            colorPresets={colorPresets}
            gradientPresets={gradientPresets}
            disabled={disabled}
          />
        </div>
      )}

      {/* PANEL 2: GAMBAR LATAR (BACKGROUND IMAGE) */}
      {activeTab === 'image' && (
        <div className="space-y-3.5 p-3 rounded-lg border border-[color:var(--color-border)]/70 bg-[color:var(--color-surface)]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[color:var(--color-foreground)]">
              Gunakan Gambar Latar
            </label>
            <SelectGroup
              size="xs"
              value={state.hasImage ? 'yes' : 'no'}
              onChange={(val) => update({ hasImage: val === 'yes' })}
              options={[
                { label: 'Ya', value: 'yes' },
                { label: 'Tidak', value: 'no' },
              ]}
            />
          </div>

          {state.hasImage && (
            <div className="space-y-3 pt-2 border-t border-[color:var(--color-border)]/60">
              <div>
                <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                  URL Gambar
                </label>
                <Input
                  value={state.imageUrl || ''}
                  onChange={(e) => update({ imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  inputSize="sm"
                  className="font-mono text-xs"
                />
              </div>

              {/* Preset Gambar Cepat */}
              <div>
                <label className="text-[10px] uppercase font-bold text-[color:var(--color-text-muted)] tracking-wider block mb-1">
                  Pilihan Contoh Gambar
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {SAMPLE_IMAGES.map((img) => (
                    <button
                      key={img.name}
                      type="button"
                      onClick={() => update({ imageUrl: img.url, hasImage: true })}
                      className="text-left text-[11px] p-1.5 rounded border border-[color:var(--color-border)] hover:border-primary/60 hover:bg-[color:var(--color-surface-hover)] transition-colors truncate cursor-pointer flex items-center gap-1.5"
                    >
                      <span
                        className="w-4 h-4 rounded-xs shrink-0 bg-cover bg-center border border-black/10"
                        style={{ backgroundImage: `url(${img.url})` }}
                      />
                      <span className="truncate">{img.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                    Ukuran (Fit)
                  </label>
                  <Select
                    size="sm"
                    value={state.imageFit || 'cover'}
                    onChange={(val) => update({ imageFit: val as any })}
                    options={[
                      { value: 'cover', name: 'Cover (Menutupi)' },
                      { value: 'contain', name: 'Contain (Pas)' },
                      { value: 'auto', name: 'Auto (Ukuran Asli)' },
                    ]}
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                    Posisi Gambar
                  </label>
                  <Select
                    size="sm"
                    value={state.imagePosition || 'center'}
                    onChange={(val) => update({ imagePosition: val as any })}
                    options={[
                      { value: 'center', name: 'Center (Tengah)' },
                      { value: 'top center', name: 'Top (Atas)' },
                      { value: 'bottom center', name: 'Bottom (Bawah)' },
                      { value: 'left center', name: 'Left (Kiri)' },
                      { value: 'right center', name: 'Right (Kanan)' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                    Pengulangan (Repeat)
                  </label>
                  <Select
                    size="sm"
                    value={state.imageRepeat || 'no-repeat'}
                    onChange={(val) => update({ imageRepeat: val as any })}
                    options={[
                      { value: 'no-repeat', name: 'No-Repeat (Sekali)' },
                      { value: 'repeat', name: 'Repeat (Penuh)' },
                      { value: 'repeat-x', name: 'Repeat Horizontal (X)' },
                      { value: 'repeat-y', name: 'Repeat Vertical (Y)' },
                    ]}
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                    Efek Parallax
                  </label>
                  <Select
                    size="sm"
                    value={state.imageAttachment || 'scroll'}
                    onChange={(val) => update({ imageAttachment: val as any })}
                    options={[
                      { value: 'scroll', name: 'Normal (Scroll)' },
                      { value: 'fixed', name: 'Parallax (Fixed)' },
                    ]}
                  />
                </div>
              </div>

              {/* Overlay Tint Darken/Lighten */}
              <div className="space-y-1.5 pt-2 border-t border-[color:var(--color-border)]/50">
                <div className="flex items-center justify-between">
                  <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)]">
                    Overlay Gelap
                  </label>
                  <span className="text-[10px] font-mono text-primary font-semibold">
                    {state.overlayOpacity ?? 0}%
                  </span>
                </div>
                <RangeSlider
                  min={0}
                  max={90}
                  step={5}
                  value={state.overlayOpacity ?? 0}
                  onChange={(e) => update({ overlayOpacity: Number(e.target.value) })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* PANEL 3: POLA / PATTERN (TEXTURE & MESH) */}
      {activeTab === 'pattern' && (
        <div className="space-y-3.5 p-3 rounded-lg border border-[color:var(--color-border)]/70 bg-[color:var(--color-surface)]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[color:var(--color-foreground)]">
              Gunakan Pola / Pattern
            </label>
            <SelectGroup
              size="xs"
              value={state.hasPattern && state.patternType && state.patternType !== 'none' ? 'yes' : 'no'}
              onChange={(val) => {
                const enable = val === 'yes';
                update({
                  hasPattern: enable,
                  patternType: enable ? (state.patternType && state.patternType !== 'none' ? state.patternType : 'grid') : 'none',
                });
              }}
              options={[
                { label: 'Ya', value: 'yes' },
                { label: 'Tidak', value: 'no' },
              ]}
            />
          </div>

          {state.hasPattern && (
            <div className="space-y-3 pt-2 border-t border-[color:var(--color-border)]/60">
              <div>
                <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                  Pilih Desain Pola
                </label>
                <Select
                  size="sm"
                  value={state.patternType || 'grid'}
                  onChange={(val) => update({ patternType: val as any })}
                  options={[
                    { value: 'grid', name: 'Grid (Kotak Arsitektur)' },
                    { value: 'dots', name: 'Dots (Titik-Titik Modern)' },
                    { value: 'diagonal', name: 'Diagonal (Garis Miring)' },
                    { value: 'mesh', name: 'Mesh (Tekstur Silang)' },
                  ]}
                />
              </div>

              <div className="space-y-2.5">
                <ColorControl
                  label="Warna Garis Pola"
                  value={state.patternColor || 'rgba(0,0,0,0.15)'}
                  onChange={(hex) => update({ patternColor: hex })}
                  allowTransparent={true}
                  alpha={true}
                  disabled={disabled}
                />
                <div>
                  <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                    Kerapatan Ukuran
                  </label>
                  <Select
                    size="sm"
                    value={state.patternSize || 'md'}
                    onChange={(val) => update({ patternSize: val as any })}
                    options={[
                      { value: 'sm', name: 'Rapat (Kecil)' },
                      { value: 'md', name: 'Sedang (Normal)' },
                      { value: 'lg', name: 'Renggang (Besar)' },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
