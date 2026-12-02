import * as React from 'react';
import { Icon } from '../../lib/icon';
import { cn } from '../../lib/utils';
import { Input } from './input';
import { SelectGroup, RangeSlider } from './form';
import { SelectPill } from './form-advanced';

export interface CornerRadiusValue {
  mode?: 'all' | 'custom';
  all?: number;
  topLeft?: number;
  topRight?: number;
  bottomRight?: number;
  bottomLeft?: number;
}

export interface CornerRadiusPreset {
  label: string;
  val: number;
}

export const DEFAULT_RADIUS_PRESETS: CornerRadiusPreset[] = [
  { label: 'None (0px)', val: 0 },
  { label: 'SM (4px)', val: 4 },
  { label: 'MD (8px)', val: 8 },
  { label: 'LG (16px)', val: 16 },
  { label: 'XL (24px)', val: 24 },
  { label: 'Full (9999px)', val: 9999 },
];

/**
 * Format CornerRadiusValue atau angka tunggal menjadi string CSS `border-radius`.
 * Contoh:
 * - 16 => '16px'
 * - { mode: 'all', all: 16 } => '16px'
 * - { mode: 'custom', topLeft: 16, topRight: 16, bottomRight: 0, bottomLeft: 0 } => '16px 16px 0px 0px'
 */
export function formatCornerRadiusCSS(val?: number | CornerRadiusValue): string {
  if (val === undefined || val === null) return '0px';
  if (typeof val === 'number') return `${val}px`;

  if (val.mode === 'custom') {
    const tl = val.topLeft ?? 0;
    const tr = val.topRight ?? 0;
    const br = val.bottomRight ?? 0;
    const bl = val.bottomLeft ?? 0;
    return `${tl}px ${tr}px ${br}px ${bl}px`;
  }

  return `${val.all ?? 0}px`;
}

export interface CornerRadiusControlProps {
  value?: number | CornerRadiusValue;
  onChange?: (val: CornerRadiusValue, cssValue: string) => void;
  label?: React.ReactNode;
  max?: number;
  step?: number;
  presets?: CornerRadiusPreset[];
  className?: string;
  disabled?: boolean;
}

/**
 * Komponen resmi UI Kit untuk pengaturan Lengkung Sudut (Radius) seragam dan per-sudut.
 */
export const CornerRadiusControl: React.FC<CornerRadiusControlProps> = ({
  value,
  onChange,
  label = 'Lengkung Sudut (Radius)',
  max = 48,
  step = 2,
  presets = DEFAULT_RADIUS_PRESETS,
  className = '',
  disabled = false,
}) => {
  // Normalize value state
  const state: CornerRadiusValue = React.useMemo(() => {
    if (typeof value === 'number') {
      return {
        mode: 'all',
        all: value,
        topLeft: value,
        topRight: value,
        bottomRight: value,
        bottomLeft: value,
      };
    }
    if (value && typeof value === 'object') {
      const mode = value.mode || 'all';
      const all = value.all ?? (typeof value.topLeft === 'number' ? value.topLeft : 0);
      return {
        mode,
        all,
        topLeft: value.topLeft ?? all,
        topRight: value.topRight ?? all,
        bottomRight: value.bottomRight ?? all,
        bottomLeft: value.bottomLeft ?? all,
      };
    }
    return {
      mode: 'all',
      all: 0,
      topLeft: 0,
      topRight: 0,
      bottomRight: 0,
      bottomLeft: 0,
    };
  }, [value]);

  const mode = state.mode || 'all';

  const triggerChange = (next: CornerRadiusValue) => {
    if (onChange) {
      onChange(next, formatCornerRadiusCSS(next));
    }
  };

  const handleModeChange = (newMode: 'all' | 'custom') => {
    if (newMode === mode) return;
    if (newMode === 'all') {
      const allVal = state.topLeft ?? state.all ?? 0;
      triggerChange({
        mode: 'all',
        all: allVal,
        topLeft: allVal,
        topRight: allVal,
        bottomRight: allVal,
        bottomLeft: allVal,
      });
    } else {
      const currentAll = state.all ?? 0;
      triggerChange({
        mode: 'custom',
        all: currentAll,
        topLeft: state.topLeft ?? currentAll,
        topRight: state.topRight ?? currentAll,
        bottomRight: state.bottomRight ?? currentAll,
        bottomLeft: state.bottomLeft ?? currentAll,
      });
    }
  };

  const handleAllChange = (num: number) => {
    const clean = Math.max(0, isNaN(num) ? 0 : num);
    triggerChange({
      mode: 'all',
      all: clean,
      topLeft: clean,
      topRight: clean,
      bottomRight: clean,
      bottomLeft: clean,
    });
  };

  const handleCornerChange = (corner: 'topLeft' | 'topRight' | 'bottomRight' | 'bottomLeft', num: number) => {
    const clean = Math.max(0, isNaN(num) ? 0 : num);
    triggerChange({
      ...state,
      mode: 'custom',
      [corner]: clean,
    });
  };

  return (
    <div className={cn('space-y-2.5', className)}>
      {/* Header Label & Value Display */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[color:var(--color-foreground)] flex items-center gap-1.5">
          <Icon name="square" size={12} className="text-primary" />
          <span>{label}</span>
        </label>
        {mode === 'all' && (
          <span className="text-[11px] font-mono font-bold text-primary">
            {state.all ?? 0}px
          </span>
        )}
      </div>

      {/* Mode Selector (Semua vs Per-Sudut) */}
      <div className="flex justify-center">
        <SelectGroup
          value={mode}
          onChange={(val) => handleModeChange(val as 'all' | 'custom')}
          options={[
            {
              label: (
                <span className="flex items-center gap-1">
                  <Icon name="link" size={11} /> Semua (Seragam)
                </span>
              ),
              value: 'all',
            },
            {
              label: (
                <span className="flex items-center gap-1">
                  <Icon name="unlink" size={11} /> Per-Sisi
                </span>
              ),
              value: 'custom',
            },
          ]}
          size="sm"
          className="w-full"
        />
      </div>

      {/* Mode: Semua (Seragam) */}
      {mode === 'all' ? (
        <div className="space-y-2 pt-0.5">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <RangeSlider
                min={0}
                max={max}
                step={step}
                value={Math.min(max, state.all ?? 0)}
                onChange={(e) => handleAllChange(Number(e.target.value))}
                disabled={disabled}
              />
            </div>
            <div className="w-[88px] shrink-0">
              <Input
                type="number"
                min={0}
                max={9999}
                value={state.all ?? 0}
                onChange={(e) => handleAllChange(Number(e.target.value))}
                size="xs"
                suffix="px"
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>
          </div>

          {/* Quick Preset Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {presets.map((preset) => (
              <SelectPill
                key={preset.val}
                size="xs"
                variant="soft"
                radius="lg"
                selected={(state.all ?? 0) === preset.val}
                onClick={() => handleAllChange(preset.val)}
                className="font-mono"
                disabled={disabled}
              >
                {preset.label}
              </SelectPill>
            ))}
          </div>
        </div>
      ) : (
        /* Mode: Per-Sudut (Custom Corners) */
        <div className="space-y-2 pt-0.5">
          <div className="grid grid-cols-2 gap-2.5 p-2.5 rounded-lg border border-[color:var(--color-border)]/70 bg-[color:var(--color-surface)]">
            {/* Top-Left */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
                  <Icon name="corner-up-left" size={10} /> Kiri Atas
                </span>
                <span className="font-mono text-primary text-[9.5px]">TL</span>
              </div>
              <Input
                type="number"
                min={0}
                max={9999}
                value={state.topLeft ?? 0}
                onChange={(e) => handleCornerChange('topLeft', Number(e.target.value))}
                size="xs"
                suffix="px"
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>

            {/* Top-Right */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
                  <Icon name="corner-up-right" size={10} /> Kanan Atas
                </span>
                <span className="font-mono text-primary text-[9.5px]">TR</span>
              </div>
              <Input
                type="number"
                min={0}
                max={9999}
                value={state.topRight ?? 0}
                onChange={(e) => handleCornerChange('topRight', Number(e.target.value))}
                size="xs"
                suffix="px"
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>

            {/* Bottom-Left */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
                  <Icon name="corner-down-left" size={10} /> Kiri Bawah
                </span>
                <span className="font-mono text-primary text-[9.5px]">BL</span>
              </div>
              <Input
                type="number"
                min={0}
                max={9999}
                value={state.bottomLeft ?? 0}
                onChange={(e) => handleCornerChange('bottomLeft', Number(e.target.value))}
                size="xs"
                suffix="px"
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>

            {/* Bottom-Right */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
                  <Icon name="corner-down-right" size={10} /> Kanan Bawah
                </span>
                <span className="font-mono text-primary text-[9.5px]">BR</span>
              </div>
              <Input
                type="number"
                min={0}
                max={9999}
                value={state.bottomRight ?? 0}
                onChange={(e) => handleCornerChange('bottomRight', Number(e.target.value))}
                size="xs"
                suffix="px"
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>
          </div>

          {/* Quick Directional Corner Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { label: 'Atas Saja (16px)', tl: 16, tr: 16, br: 0, bl: 0 },
              { label: 'Bawah Saja (16px)', tl: 0, tr: 0, br: 16, bl: 16 },
              { label: 'Kiri Saja (16px)', tl: 16, tr: 0, br: 0, bl: 16 },
              { label: 'Kanan Saja (16px)', tl: 0, tr: 16, br: 16, bl: 0 },
              { label: 'Reset (0px)', tl: 0, tr: 0, br: 0, bl: 0 },
            ].map((preset) => {
              const isSelected =
                (state.topLeft ?? 0) === preset.tl &&
                (state.topRight ?? 0) === preset.tr &&
                (state.bottomRight ?? 0) === preset.br &&
                (state.bottomLeft ?? 0) === preset.bl;
              return (
                <SelectPill
                  key={preset.label}
                  size="xs"
                  variant="soft"
                  radius="lg"
                  selected={isSelected}
                  onClick={() =>
                    triggerChange({
                      mode: 'custom',
                      all: 0,
                      topLeft: preset.tl,
                      topRight: preset.tr,
                      bottomRight: preset.br,
                      bottomLeft: preset.bl,
                    })
                  }
                  className="font-mono"
                  disabled={disabled}
                >
                  {preset.label}
                </SelectPill>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
