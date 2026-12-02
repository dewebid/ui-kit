import * as React from 'react';
import { Icon } from '../../../lib/icon';
import { cn } from '../../../lib/utils';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { SelectGroup, RangeSlider } from '../../ui/form';
import { SelectPill } from '../../ui/form-advanced';
import {
  type StyleUnit,
  type SpacingValue,
  DEFAULT_STYLE_UNIT_SPECS,
  formatSpacingCSS,
} from './types';

export interface SpacingControlProps {
  value?: number | SpacingValue;
  onChange?: (val: SpacingValue, cssValue: string) => void;
  label?: React.ReactNode;
  icon?: string;
  allowedUnits?: StyleUnit[];
  allowPerSide?: boolean;
  className?: string;
  disabled?: boolean;
}

/**
 * Komponen Dashboard Compound untuk pengaturan Jarak (Margin, Padding, Grid Gap) seragam dan per-sisi
 * dengan dukungan multi-satuan dinamis (px, %, rem, em).
 */
export const SpacingControl: React.FC<SpacingControlProps> = ({
  value,
  onChange,
  label = 'Spacing',
  icon = 'layers',
  allowedUnits = ['px', '%', 'rem', 'em'],
  allowPerSide = true,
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

  const state: SpacingValue = React.useMemo(() => {
    if (typeof value === 'number') {
      return {
        mode: 'all',
        unit: internalUnit,
        all: value,
        top: value,
        right: value,
        bottom: value,
        left: value,
      };
    }
    if (value && typeof value === 'object') {
      const mode = value.mode || 'all';
      const unit = value.unit || internalUnit;
      const all = value.all ?? (typeof value.top === 'number' ? value.top : 0);
      return {
        mode,
        unit,
        all,
        top: value.top ?? all,
        right: value.right ?? all,
        bottom: value.bottom ?? all,
        left: value.left ?? all,
      };
    }
    return {
      mode: 'all',
      unit: internalUnit,
      all: 0,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    };
  }, [value, internalUnit]);

  const mode = state.mode || 'all';
  const unit: StyleUnit = state.unit || internalUnit;
  const spec = DEFAULT_STYLE_UNIT_SPECS[unit] || DEFAULT_STYLE_UNIT_SPECS.px;

  const triggerChange = (next: SpacingValue) => {
    if (onChange) {
      onChange(next, formatSpacingCSS(next));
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
      const allVal = state.top ?? state.all ?? 0;
      triggerChange({
        ...state,
        mode: 'all',
        all: allVal,
        top: allVal,
        right: allVal,
        bottom: allVal,
        left: allVal,
      });
    } else {
      const currentAll = state.all ?? 0;
      triggerChange({
        ...state,
        mode: 'custom',
        all: currentAll,
        top: state.top ?? currentAll,
        right: state.right ?? currentAll,
        bottom: state.bottom ?? currentAll,
        left: state.left ?? currentAll,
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
      top: convertUnit(state.top ?? 0, unit, newUnit),
      right: convertUnit(state.right ?? 0, unit, newUnit),
      bottom: convertUnit(state.bottom ?? 0, unit, newUnit),
      left: convertUnit(state.left ?? 0, unit, newUnit),
    });
  };

  const handleReset = () => {
    const defaultUnit = allowedUnits[0] || 'px';
    setInternalUnit(defaultUnit);
    triggerChange({
      mode: 'all',
      unit: defaultUnit,
      all: 0,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    });
  };

  const handleAllChange = (num: number) => {
    const clean = Math.max(0, isNaN(num) ? 0 : num);
    triggerChange({
      ...state,
      mode: 'all',
      all: clean,
      top: clean,
      right: clean,
      bottom: clean,
      left: clean,
    });
  };

  const handleSideChange = (side: 'top' | 'right' | 'bottom' | 'left', num: number) => {
    const clean = Math.max(0, isNaN(num) ? 0 : num);
    triggerChange({
      ...state,
      mode: 'custom',
      [side]: clean,
    });
  };

  return (
    <div className={cn('space-y-2.5', className)}>
      {/* Header Label & Tombol Reset */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[color:var(--color-foreground)] flex items-center gap-1.5">
          <Icon name={icon} size={12} className="text-primary" />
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

      {/* Mode Selector (Semua vs Per-Sisi) */}
      {allowPerSide && (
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
      )}

      {/* Mode: Semua (Seragam) */}
      {mode === 'all' || !allowPerSide ? (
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
                {`${val}${unit}`}
              </SelectPill>
            ))}
          </div>
        </div>
      ) : (
        /* Mode: Per-Sisi (Custom 4 Sides) */
        <div className="space-y-2 pt-0.5">
          <div className="grid grid-cols-2 gap-2.5 p-2.5 rounded-lg border border-[color:var(--color-border)]/70 bg-[color:var(--color-surface)]">
            {/* Top */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
                  <Icon name="arrow-up" size={10} /> Atas (Top)
                </span>
              </div>
              <Input
                type="number"
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.top ?? 0}
                onChange={(e) => handleSideChange('top', Number(e.target.value))}
                size="xs"
                suffix={unit}
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>

            {/* Right */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
                  <Icon name="arrow-right" size={10} /> Kanan (Right)
                </span>
              </div>
              <Input
                type="number"
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.right ?? 0}
                onChange={(e) => handleSideChange('right', Number(e.target.value))}
                size="xs"
                suffix={unit}
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>

            {/* Bottom */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
                  <Icon name="arrow-down" size={10} /> Bawah (Bottom)
                </span>
              </div>
              <Input
                type="number"
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.bottom ?? 0}
                onChange={(e) => handleSideChange('bottom', Number(e.target.value))}
                size="xs"
                suffix={unit}
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>

            {/* Left */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
                  <Icon name="arrow-left" size={10} /> Kiri (Left)
                </span>
              </div>
              <Input
                type="number"
                min={spec.min}
                max={9999}
                step={spec.step}
                value={state.left ?? 0}
                onChange={(e) => handleSideChange('left', Number(e.target.value))}
                size="xs"
                suffix={unit}
                inputClassName="text-center font-mono"
                disabled={disabled}
              />
            </div>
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
