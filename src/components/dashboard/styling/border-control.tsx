import * as React from 'react';
import { Icon } from '../../../lib/icon';
import { cn } from '../../../lib/utils';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { SelectGroup, RangeSlider } from '../../ui/form';
import { ColorControl } from './color-control';
import {
  type StyleUnit,
  type BorderValue,
  formatBorderCSS,
} from './types';

export interface BorderControlProps {
  value?: BorderValue;
  onChange?: (val: BorderValue, cssValue: string) => void;
  label?: React.ReactNode;
  allowedUnits?: StyleUnit[];
  className?: string;
  disabled?: boolean;
}

/**
 * Komponen Dashboard Compound untuk pengaturan Gaya, Tebal, dan Warna Border.
 */
export const BorderControl: React.FC<BorderControlProps> = ({
  value,
  onChange,
  label = 'Border (Garis Pembatas)',
  allowedUnits = ['px'],
  className = '',
  disabled = false,
}) => {
  const state: BorderValue = React.useMemo(() => {
    const baseWidth = value?.width ?? 1;
    return {
      mode: value?.mode || 'all',
      style: value?.style || 'none',
      width: baseWidth,
      widthTop: value?.widthTop ?? baseWidth,
      widthRight: value?.widthRight ?? baseWidth,
      widthBottom: value?.widthBottom ?? baseWidth,
      widthLeft: value?.widthLeft ?? baseWidth,
      unit: value?.unit || 'px',
      color: value?.color || '#e2e8f0',
    };
  }, [value]);

  const unit = state.unit || 'px';

  const triggerChange = (next: BorderValue) => {
    if (onChange) {
      onChange(next, formatBorderCSS(next));
    }
  };

  const handleStyleChange = (style: 'none' | 'solid' | 'dashed' | 'dotted') => {
    triggerChange({
      ...state,
      style,
    });
  };

  const handleModeChange = (mode: 'all' | 'custom') => {
    if (mode === 'all') {
      const w = state.widthTop ?? state.width ?? 1;
      triggerChange({
        ...state,
        mode: 'all',
        width: w,
        widthTop: w,
        widthRight: w,
        widthBottom: w,
        widthLeft: w,
      });
    } else {
      const w = state.width ?? 1;
      triggerChange({
        ...state,
        mode: 'custom',
        widthTop: state.widthTop ?? w,
        widthRight: state.widthRight ?? w,
        widthBottom: state.widthBottom ?? w,
        widthLeft: state.widthLeft ?? w,
      });
    }
  };

  const handleUnitChange = (nextUnit: StyleUnit) => {
    triggerChange({
      ...state,
      unit: nextUnit,
    });
  };

  const handleWidthChange = (width: number) => {
    const clean = Math.max(0, isNaN(width) ? 0 : width);
    triggerChange({
      ...state,
      width: clean,
      widthTop: clean,
      widthRight: clean,
      widthBottom: clean,
      widthLeft: clean,
    });
  };

  const handleSideWidthChange = (side: 'widthTop' | 'widthRight' | 'widthBottom' | 'widthLeft', width: number) => {
    const clean = Math.max(0, isNaN(width) ? 0 : width);
    triggerChange({
      ...state,
      mode: 'custom',
      [side]: clean,
    });
  };

  const handleColorChange = (color: string) => {
    triggerChange({
      ...state,
      color,
    });
  };

  const handleReset = () => {
    triggerChange({
      mode: 'all',
      style: 'none',
      width: 1,
      widthTop: 1,
      widthRight: 1,
      widthBottom: 1,
      widthLeft: 1,
      unit: 'px',
      color: '#e2e8f0',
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

      <SelectGroup
        size="sm"
        fullWidth={true}
        value={state.style || 'none'}
        onChange={(val) => !disabled && handleStyleChange(val as any)}
        options={[
          { label: 'None', value: 'none' },
          { label: 'Solid', value: 'solid' },
          { label: 'Dashed', value: 'dashed' },
          { label: 'Dotted', value: 'dotted' },
        ]}
        className={cn('w-full', disabled && 'opacity-50 pointer-events-none')}
      />

      {state.style && state.style !== 'none' && (
        <div className="space-y-3 p-2.5 rounded-lg border border-[color:var(--color-border)]/70 bg-[color:var(--color-surface)]">
          {/* Mode Selector (Semua vs Per-Sisi) */}
          <div className="w-full">
            <SelectGroup
              fullWidth={true}
              value={state.mode || 'all'}
              onChange={(val) => !disabled && handleModeChange(val as 'all' | 'custom')}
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
                      <Icon name="shuffle" size={11} /> Per-Sisi
                    </span>
                  ),
                  value: 'custom',
                },
              ]}
              size="xs"
            />
          </div>

          {/* Mode Semua: Tebal Garis Tunggal */}
          {state.mode !== 'custom' ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-medium text-[color:var(--color-text-muted)] block">
                  Ketebalan Garis
                </label>
                <span className="font-mono text-[10px] text-primary">{state.width ?? 1}{unit}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <RangeSlider
                    min={1}
                    max={16}
                    step={1}
                    value={state.width ?? 1}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                    disabled={disabled}
                  />
                </div>
                <div className="w-14 shrink-0">
                  <Input
                    type="number"
                    min={1}
                    max={32}
                    value={state.width ?? 1}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                    size="xs"
                    suffix={unit}
                    inputClassName="text-center font-mono"
                    disabled={disabled}
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Mode Custom: Input 4 Sisi */
            <div className="space-y-2">
              <label className="text-[10px] font-medium text-[color:var(--color-text-muted)] block">
                Ketebalan Garis Per-Sisi
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9.5px] text-[color:var(--color-text-muted)] block mb-0.5">Atas (Top)</label>
                  <Input
                    type="number"
                    min={0}
                    max={32}
                    value={state.widthTop ?? 0}
                    onChange={(e) => handleSideWidthChange('widthTop', Number(e.target.value))}
                    size="xs"
                    suffix={unit}
                    inputClassName="text-center font-mono"
                    disabled={disabled}
                  />
                </div>
                <div>
                  <label className="text-[9.5px] text-[color:var(--color-text-muted)] block mb-0.5">Kanan (Right)</label>
                  <Input
                    type="number"
                    min={0}
                    max={32}
                    value={state.widthRight ?? 0}
                    onChange={(e) => handleSideWidthChange('widthRight', Number(e.target.value))}
                    size="xs"
                    suffix={unit}
                    inputClassName="text-center font-mono"
                    disabled={disabled}
                  />
                </div>
                <div>
                  <label className="text-[9.5px] text-[color:var(--color-text-muted)] block mb-0.5">Bawah (Bottom)</label>
                  <Input
                    type="number"
                    min={0}
                    max={32}
                    value={state.widthBottom ?? 0}
                    onChange={(e) => handleSideWidthChange('widthBottom', Number(e.target.value))}
                    size="xs"
                    suffix={unit}
                    inputClassName="text-center font-mono"
                    disabled={disabled}
                  />
                </div>
                <div>
                  <label className="text-[9.5px] text-[color:var(--color-text-muted)] block mb-0.5">Kiri (Left)</label>
                  <Input
                    type="number"
                    min={0}
                    max={32}
                    value={state.widthLeft ?? 0}
                    onChange={(e) => handleSideWidthChange('widthLeft', Number(e.target.value))}
                    size="xs"
                    suffix={unit}
                    inputClassName="text-center font-mono"
                    disabled={disabled}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Warna Garis (Pilihan Tema UI Kit & Kustom Hex dengan Opacity) */}
          <div className="pt-2 border-t border-[color:var(--color-border)]/50">
            <ColorControl
              label="Warna Garis"
              value={state.color || 'var(--color-border)'}
              onChange={handleColorChange}
              allowTransparent={true}
              alpha={true}
              disabled={disabled}
            />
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
