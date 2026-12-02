import * as React from 'react';
import { Icon } from '../../../lib/icon';
import { cn } from '../../../lib/utils';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { SelectGroup, RangeSlider } from '../../ui/form';
import { SelectPill } from '../../ui/form-advanced';
import {
  type StyleUnit,
  type CornerRadiusValue,
  DEFAULT_RADIUS_UNIT_SPECS,
  formatCornerRadiusCSS,
} from './types';

export interface CornerRadiusControlProps {
  value?: number | CornerRadiusValue;
  onChange?: (val: CornerRadiusValue, cssValue: string) => void;
  label?: React.ReactNode;
  allowedUnits?: StyleUnit[];
  className?: string;
  disabled?: boolean;
}

/**
 * Komponen Dashboard Compound untuk pengaturan Lengkung Sudut (Radius) seragam dan per-sudut
 * dengan dukungan multi-satuan dinamis (px, %, rem, em).
 */
export const CornerRadiusControl: React.FC<CornerRadiusControlProps> = ({
  value,
  onChange,
  label = 'Lengkung Sudut (Radius)',
  allowedUnits = ['px', '%', 'rem', 'em'],
  className = '',
  disabled = false,
}) => {
  // Normalize value state
  const [internalUnit, setInternalUnit] = React.useState<StyleUnit>(() => {
    if (value && typeof value === 'object' && value.unit) return value.unit;
    return allowedUnits[0] || 'px';
  });

  // Sync internalUnit if value.unit changes externally
  React.useEffect(() => {
    if (value && typeof value === 'object' && value.unit && value.unit !== internalUnit) {
      setInternalUnit(value.unit);
    }
  }, [value]);

  const state: CornerRadiusValue = React.useMemo(() => {
    if (typeof value === 'number') {
      return {
        mode: 'all',
        unit: internalUnit,
        all: value,
        topLeft: value,
        topRight: value,
        bottomRight: value,
        bottomLeft: value,
      };
    }
    if (value && typeof value === 'object') {
      const mode = value.mode || 'all';
      const unit = value.unit || internalUnit;
      const all = value.all ?? (typeof value.topLeft === 'number' ? value.topLeft : 0);
      return {
        mode,
        unit,
        all,
        topLeft: value.topLeft ?? all,
        topRight: value.topRight ?? all,
        bottomRight: value.bottomRight ?? all,
        bottomLeft: value.bottomLeft ?? all,
      };
    }
    return {
      mode: 'all',
      unit: internalUnit,
      all: 0,
      topLeft: 0,
      topRight: 0,
      bottomRight: 0,
      bottomLeft: 0,
    };
  }, [value, internalUnit]);

  const mode = state.mode || 'all';
  const unit: StyleUnit = state.unit || internalUnit;
  const spec = DEFAULT_RADIUS_UNIT_SPECS[unit] || DEFAULT_RADIUS_UNIT_SPECS.px;

  const triggerChange = (next: CornerRadiusValue) => {
    if (onChange) {
      onChange(next, formatCornerRadiusCSS(next));
    }
  };

  const convertUnit = (val: number, from: StyleUnit, to: StyleUnit): number => {
    if (from === to) return val;
    let px = val;
    if (from === 'rem' || from === 'em') px = val * 16;
    if (to === 'rem' || to === 'em') return Math.round((px / 16) * 100) / 100;
    if (to === '%') return Math.min(100, Math.round(px));
    return Math.round(px);
  };

  const handleModeChange = (newMode: 'all' | 'custom') => {
    if (newMode === mode) return;
    if (newMode === 'all') {
      const allVal = state.topLeft ?? state.all ?? 0;
      triggerChange({
        ...state,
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
        ...state,
        mode: 'custom',
        all: currentAll,
        topLeft: state.topLeft ?? currentAll,
        topRight: state.topRight ?? currentAll,
        bottomRight: state.bottomRight ?? currentAll,
        bottomLeft: state.bottomLeft ?? currentAll,
      });
    }
  };

  const handleUnitChange = (newUnit: StyleUnit) => {
    if (newUnit === unit) return;
    setInternalUnit(newUnit);
    triggerChange({
      ...state,
      unit: newUnit,
      all: convertUnit(state.all ?? 0, unit, newUnit),
      topLeft: convertUnit(state.topLeft ?? 0, unit, newUnit),
      topRight: convertUnit(state.topRight ?? 0, unit, newUnit),
      bottomRight: convertUnit(state.bottomRight ?? 0, unit, newUnit),
      bottomLeft: convertUnit(state.bottomLeft ?? 0, unit, newUnit),
    });
  };

  const handleReset = () => {
    const defaultUnit = allowedUnits[0] || 'px';
    setInternalUnit(defaultUnit);
    triggerChange({
      mode: 'all',
      unit: defaultUnit,
      all: 0,
      topLeft: 0,
      topRight: 0,
      bottomRight: 0,
      bottomLeft: 0,
    });
  };

  const handleAllChange = (num: number) => {
    const clean = Math.max(0, isNaN(num) ? 0 : num);
    triggerChange({
      ...state,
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
      {/* Header Label & Tombol Reset */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[color:var(--color-foreground)] flex items-center gap-1.5">
          <Icon name="square" size={12} className="text-primary" />
          <span>{label}</span>
        </label>

        <Button
          type="button"
          variant="ghost"
          size="xs"
          color="default"
          onClick={handleReset}
          disabled={disabled}
          title="Reset ke nilai default"
          className="h-6 px-2 gap-1 text-[11px]"
        >
          <Icon name="rotateCcw" size={11} />
          <span>Reset</span>
        </Button>
      </div>

      {/* Mode Selector (Semua vs Per-Sudut) */}
      <div className="w-full">
        <SelectGroup
          fullWidth={true}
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
                min={spec.min}
                max={spec.max}
                step={spec.step}
                value={Math.min(spec.max, state.all ?? 0)}
                onChange={(e) => handleAllChange(Number(e.target.value))}
                disabled={disabled}
              />
            </div>
            <div className="w-[88px] shrink-0">
              <Input
                type="number"
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.all ?? 0}
                onChange={(e) => handleAllChange(Number(e.target.value))}
                size="xs"
                suffix={unit}
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>
          </div>

          {/* Quick Preset Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {spec.presets.map((val) => (
              <SelectPill
                key={val}
                size="xs"
                variant="soft"
                radius="lg"
                selected={(state.all ?? 0) === val}
                onClick={() => handleAllChange(val)}
                className="font-mono"
                disabled={disabled}
              >
                {val === 0 ? 'None (0)' : `${val}${unit}`}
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
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.topLeft ?? 0}
                onChange={(e) => handleCornerChange('topLeft', Number(e.target.value))}
                size="xs"
                suffix={unit}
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
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.topRight ?? 0}
                onChange={(e) => handleCornerChange('topRight', Number(e.target.value))}
                size="xs"
                suffix={unit}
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
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.bottomLeft ?? 0}
                onChange={(e) => handleCornerChange('bottomLeft', Number(e.target.value))}
                size="xs"
                suffix={unit}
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
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.bottomRight ?? 0}
                onChange={(e) => handleCornerChange('bottomRight', Number(e.target.value))}
                size="xs"
                suffix={unit}
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>
          </div>

          {/* Quick Directional Corner Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { label: `Atas Saja (${unit === 'px' ? 16 : 1}${unit})`, tl: unit === 'px' ? 16 : 1, tr: unit === 'px' ? 16 : 1, br: 0, bl: 0 },
              { label: `Bawah Saja (${unit === 'px' ? 16 : 1}${unit})`, tl: 0, tr: 0, br: unit === 'px' ? 16 : 1, bl: unit === 'px' ? 16 : 1 },
              { label: `Kiri Saja (${unit === 'px' ? 16 : 1}${unit})`, tl: unit === 'px' ? 16 : 1, tr: 0, br: 0, bl: unit === 'px' ? 16 : 1 },
              { label: `Kanan Saja (${unit === 'px' ? 16 : 1}${unit})`, tl: 0, tr: unit === 'px' ? 16 : 1, br: unit === 'px' ? 16 : 1, bl: 0 },
              { label: 'Reset (0)', tl: 0, tr: 0, br: 0, bl: 0 },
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
                      ...state,
                      mode: 'custom',
                      all: 0,
                      topLeft: preset.tl,
                      topRight: preset.tr,
                      bottomRight: preset.br,
                      bottomLeft: preset.bl,
                    })
                  }
                  className="font-mono text-[11px]"
                  disabled={disabled}
                >
                  {preset.label}
                </SelectPill>
              );
            })}
          </div>
        </div>
      )}

      {/* Unit Selector di Bagian Bawah Menggunakan Komponen Resmi UI Kit */}
      {allowedUnits.length > 1 && (
        <div className="flex items-center justify-center pt-1">
          <SelectGroup
            size="xs"
            value={unit}
            onChange={(val) => !disabled && handleUnitChange(val as StyleUnit)}
            options={allowedUnits.map((u) => ({ label: u.toLowerCase(), value: u }))}
          />
        </div>
      )}
    </div>
  );
};
