import * as React from 'react';
import { cn } from '../../../lib/utils';
import { SelectGroup, InputColor } from '../../ui/form';
import { Select } from '../../ui/form-advanced';
import { ColorControl, THEME_COLOR_OPTIONS } from './color-control';

export interface BackgroundColorValue {
  colorMode?: 'none' | 'solid' | 'gradient';
  color?: string;
  gradientType?: 'linear' | 'radial';
  gradientAngle?: number;
  gradientFrom?: string;
  gradientTo?: string;
}

export interface ColorPresetItem {
  name: string;
  value: string;
}

export interface GradientPresetItem {
  name: string;
  from: string;
  to: string;
  angle?: number;
}

export interface BackgroundColorControlProps {
  value?: BackgroundColorValue;
  onChange?: (val: BackgroundColorValue) => void;
  colorPresets?: ColorPresetItem[];
  gradientPresets?: GradientPresetItem[];
  showPresets?: boolean;
  disabled?: boolean;
  className?: string;
}

export const DEFAULT_COLOR_PRESETS: ColorPresetItem[] = [
  { name: 'Putih', value: '#ffffff' },
  { name: 'Slate Light', value: '#f8fafc' },
  { name: 'Muted Gray', value: '#f1f5f9' },
  { name: 'Dark Slate', value: '#0f172a' },
  { name: 'Hitam', value: '#000000' },
  { name: 'Primary Light', value: 'var(--color-primary-light)' },
  { name: 'Primary', value: 'var(--color-primary)' },
  { name: 'Secondary', value: 'var(--color-secondary)' },
  { name: 'Surface', value: 'var(--color-surface)' },
  { name: 'Background', value: 'var(--color-background)' },
];

export const DEFAULT_GRADIENT_PRESETS: GradientPresetItem[] = [
  { name: 'Indigo Cyan', from: '#4f46e5', to: '#06b6d4', angle: 135 },
  { name: 'Sunset Glow', from: '#f43f5e', to: '#fb923c', angle: 135 },
  { name: 'Emerald Teal', from: '#059669', to: '#14b8a6', angle: 135 },
  { name: 'Deep Purple', from: '#7c3aed', to: '#db2777', angle: 135 },
  { name: 'Midnight', from: '#0f172a', to: '#334155', angle: 135 },
  { name: 'Amber Warm', from: '#d97706', to: '#f59e0b', angle: 135 },
];

/**
 * Komponen Terpadu Pengaturan Warna Background (Solid, Gradasi, dan Preset Swatch)
 */
export const BackgroundColorControl: React.FC<BackgroundColorControlProps> = ({
  value,
  onChange,
  colorPresets = DEFAULT_COLOR_PRESETS,
  gradientPresets = DEFAULT_GRADIENT_PRESETS,
  showPresets = true,
  disabled = false,
  className = '',
}) => {
  const colorMode = value?.colorMode || 'none';
  const color = value?.color;
  const gradientType = value?.gradientType || 'linear';
  const gradientAngle = value?.gradientAngle ?? 135;
  const gradientFrom = value?.gradientFrom || '#4f46e5';
  const gradientTo = value?.gradientTo || '#06b6d4';

  const [gradientColorMode, setGradientColorMode] = React.useState<'preset' | 'custom'>(() => {
    const isFromPreset = gradientFrom?.startsWith('var(') || gradientFrom === 'transparent';
    const isToPreset = gradientTo?.startsWith('var(') || gradientTo === 'transparent';
    return isFromPreset || isToPreset ? 'preset' : 'custom';
  });

  const update = (patch: Partial<BackgroundColorValue>) => {
    if (onChange) {
      const nextMode = patch.colorMode !== undefined ? patch.colorMode : colorMode;
      let nextColor = patch.color !== undefined ? patch.color : color;
      if (nextMode === 'solid' && !nextColor) {
        nextColor = '#ffffff';
      }
      onChange({
        colorMode: nextMode,
        color: nextColor,
        gradientType: patch.gradientType || gradientType,
        gradientAngle: patch.gradientAngle ?? gradientAngle,
        gradientFrom: patch.gradientFrom || gradientFrom,
        gradientTo: patch.gradientTo || gradientTo,
        ...patch,
      });
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      {/* Baris Tipe Warna */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-[color:var(--color-foreground)]">
          Tipe Warna
        </label>
        <SelectGroup
          size="xs"
          value={colorMode}
          onChange={(val) => update({ colorMode: val as any })}
          options={[
            { label: 'Tidak', value: 'none' },
            { label: 'Solid', value: 'solid' },
            { label: 'Gradasi', value: 'gradient' },
          ]}
        />
      </div>

      {/* Mode Solid */}
      {colorMode === 'solid' && (
        <div className="space-y-2.5 pt-1">
          <ColorControl
            label="Pilih Warna Solid"
            value={color || 'var(--color-background)'}
            onChange={(hex) => update({ color: hex })}
            allowTransparent={true}
            alpha={true}
            disabled={disabled}
          />

          {/* Preset Warna Cepat */}
          {showPresets && colorPresets && colorPresets.length > 0 && (
            <div className="pt-2 border-t border-[color:var(--color-border)]/50">
              <label className="text-[10px] uppercase font-bold text-[color:var(--color-text-muted)] tracking-wider block mb-1.5">
                Preset Warna Cepat
              </label>
              <div className="flex flex-wrap gap-1.5">
                {colorPresets.map((cp) => {
                  const isSelected = color === cp.value;
                  return (
                    <button
                      key={cp.name}
                      type="button"
                      disabled={disabled}
                      onClick={() => update({ color: cp.value })}
                      className={cn(
                        'h-6 px-2 rounded text-[10px] font-medium border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs',
                        isSelected
                          ? 'border-[color:var(--color-primary)] ring-2 ring-[var(--color-primary)]/30 font-semibold'
                          : 'border-[color:var(--color-border)] hover:border-[color:var(--color-border-hover)] bg-[color:var(--color-surface)]'
                      )}
                      title={`${cp.name} (${cp.value})`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0 shadow-2xs"
                        style={{ backgroundColor: cp.value }}
                      />
                      <span className="text-[color:var(--color-foreground)] truncate max-w-[80px]">
                        {cp.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode Gradasi */}
      {colorMode === 'gradient' && (
        <div className="space-y-3 pt-1">
          {/* Header Format Warna Gradasi (Satu Tipe: Tema UI Kit atau Kustom Hex) */}
          <div className="flex items-center justify-between pb-0.5">
            <label className="text-[10px] font-medium text-[color:var(--color-text-muted)]">
              Format Warna
            </label>
            <SelectGroup
              size="xs"
              value={gradientColorMode}
              onChange={(newMode) => {
                const m = newMode as 'preset' | 'custom';
                setGradientColorMode(m);
                if (m === 'preset') {
                  const newFrom = gradientFrom.startsWith('var(') ? gradientFrom : 'var(--color-primary)';
                  const newTo = gradientTo.startsWith('var(') ? gradientTo : 'var(--color-accent)';
                  update({ gradientFrom: newFrom, gradientTo: newTo });
                } else {
                  const newFrom = !gradientFrom.startsWith('var(') ? gradientFrom : '#4f46e5';
                  const newTo = !gradientTo.startsWith('var(') ? gradientTo : '#06b6d4';
                  update({ gradientFrom: newFrom, gradientTo: newTo });
                }
              }}
              options={[
                { label: 'Tema UI Kit', value: 'preset' },
                { label: 'Kustom Hex', value: 'custom' },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                Dari (From)
              </label>
              {gradientColorMode === 'preset' ? (
                <Select
                  size="sm"
                  searchable={true}
                  placeholder="Pilih warna..."
                  searchPlaceholder="Cari warna..."
                  value={
                    THEME_COLOR_OPTIONS.find((opt) => opt.value === gradientFrom)?.value ||
                    gradientFrom
                  }
                  onChange={(val) => update({ gradientFrom: val })}
                  options={THEME_COLOR_OPTIONS.filter((opt) => opt.value !== 'transparent')}
                  disabled={disabled}
                />
              ) : (
                <InputColor
                  size="sm"
                  value={gradientFrom.startsWith('var(') ? '#4f46e5' : gradientFrom}
                  onChange={(val) => update({ gradientFrom: val })}
                  allowTransparent={false}
                  disabled={disabled}
                />
              )}
            </div>

            <div>
              <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                Ke (To)
              </label>
              {gradientColorMode === 'preset' ? (
                <Select
                  size="sm"
                  searchable={true}
                  placeholder="Pilih warna..."
                  searchPlaceholder="Cari warna..."
                  value={
                    THEME_COLOR_OPTIONS.find((opt) => opt.value === gradientTo)?.value ||
                    gradientTo
                  }
                  onChange={(val) => update({ gradientTo: val })}
                  options={THEME_COLOR_OPTIONS.filter((opt) => opt.value !== 'transparent')}
                  disabled={disabled}
                />
              ) : (
                <InputColor
                  size="sm"
                  value={gradientTo.startsWith('var(') ? '#06b6d4' : gradientTo}
                  onChange={(val) => update({ gradientTo: val })}
                  allowTransparent={false}
                  disabled={disabled}
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div>
              <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                Tipe Gradasi
              </label>
              <Select
                size="sm"
                value={gradientType}
                onChange={(val) => update({ gradientType: val as 'linear' | 'radial' })}
                options={[
                  { value: 'linear', name: 'Linear (Garis)' },
                  { value: 'radial', name: 'Radial (Lingkaran)' },
                ]}
                disabled={disabled}
              />
            </div>
            {gradientType !== 'radial' && (
              <div>
                <label className="text-[10.5px] font-medium text-[color:var(--color-text-muted)] block mb-1">
                  Arah Sudut ({gradientAngle}°)
                </label>
                <Select
                  size="sm"
                  value={String(gradientAngle)}
                  onChange={(val) => update({ gradientAngle: Number(val) })}
                  options={[
                    { value: '135', name: '135° (Diagonal)' },
                    { value: '90', name: '90° (Kiri ke Kanan)' },
                    { value: '180', name: '180° (Atas ke Bawah)' },
                    { value: '45', name: '45° (Miring Naik)' },
                  ]}
                  disabled={disabled}
                />
              </div>
            )}
          </div>

          {/* Preset Gradasi Cepat */}
          {showPresets && gradientPresets && gradientPresets.length > 0 && (
            <div className="pt-2 border-t border-[color:var(--color-border)]/50">
              <label className="text-[10px] uppercase font-bold text-[color:var(--color-text-muted)] tracking-wider block mb-1.5">
                Preset Gradasi Modern
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {gradientPresets.map((gp) => (
                  <button
                    key={gp.name}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      const isPreset = gp.from.startsWith('var(') || gp.to.startsWith('var(');
                      setGradientColorMode(isPreset ? 'preset' : 'custom');
                      update({
                        colorMode: 'gradient',
                        gradientFrom: gp.from,
                        gradientTo: gp.to,
                        gradientAngle: gp.angle ?? 135,
                        gradientType: 'linear',
                      });
                    }}
                    className="h-7 rounded border border-[color:var(--color-border)]/80 text-[10px] font-medium text-white shadow-2xs hover:scale-105 transition-transform flex items-center justify-center cursor-pointer"
                    style={{
                      background: `linear-gradient(${gp.angle ?? 135}deg, ${gp.from}, ${gp.to})`,
                    }}
                    title={gp.name}
                  >
                    <span className="drop-shadow-sm font-semibold truncate px-1">{gp.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
