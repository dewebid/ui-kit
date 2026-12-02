import * as React from 'react';
import { SelectGroup, InputColor } from '../../ui/form';
import { Select, type SelectOption } from '../../ui/form-advanced';
import { resolveBaseHex } from '../../../lib/color/engine';
import { DEFAULT_BRAND_COLORS } from '../../../lib/color/config';
import { cn } from '../../../lib/utils';

export interface ColorControlProps {
  value?: string;
  onChange?: (color: string) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  allowTransparent?: boolean;
  alpha?: boolean;
  defaultMode?: 'preset' | 'custom';
}

const THEME_SLOT_KEYS = [
  { key: 'background', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'foreground', label: 'Foreground' },
  { key: 'border', label: 'Border' },
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent', label: 'Accent' },
  { key: 'muted', label: 'Muted' },
  { key: 'success', label: 'Success' },
  { key: 'warning', label: 'Warning' },
  { key: 'danger', label: 'Danger' },
  { key: 'info', label: 'Info' },
];

const BASE_COLOR_KEYS = [
  { key: 'blue', label: 'Blue' },
  { key: 'indigo', label: 'Indigo' },
  { key: 'sky', label: 'Sky' },
  { key: 'cyan', label: 'Cyan' },
  { key: 'teal', label: 'Teal' },
  { key: 'emerald', label: 'Emerald' },
  { key: 'green', label: 'Green' },
  { key: 'lime', label: 'Lime' },
  { key: 'yellow', label: 'Yellow' },
  { key: 'amber', label: 'Amber' },
  { key: 'orange', label: 'Orange' },
  { key: 'red', label: 'Red' },
  { key: 'rose', label: 'Rose' },
  { key: 'pink', label: 'Pink' },
  { key: 'fuchsia', label: 'Fuchsia' },
  { key: 'purple', label: 'Purple' },
  { key: 'violet', label: 'Violet' },
  { key: 'mauve', label: 'Mauve' },
  { key: 'mist', label: 'Mist' },
  { key: 'olive', label: 'Olive' },
  { key: 'slate', label: 'Slate' },
  { key: 'gray', label: 'Gray' },
  { key: 'stone', label: 'Stone' },
  { key: 'dark', label: 'Dark' },
  { key: 'light', label: 'Light' },
];

const SHADES = [
  { suffix: '', label: '' },
  { suffix: '-light', label: ' (light)' },
  { suffix: '-lighter', label: ' (lighter)' },
  { suffix: '-dark', label: ' (dark)' },
  { suffix: '-darker', label: ' (darker)' },
];

/**
 * Daftar token warna resmi UI Kit lengkap dengan variasi shade (Default, Light, Lighter, Dark, Darker).
 * Warna yang tidak terdefinisi (kosong/transparan) otomatis diabaikan.
 */
export const buildThemeColorOptions = (): SelectOption[] => {
  const options: SelectOption[] = [
    {
      value: 'transparent',
      name: 'Transparent',
      inlineIcon: (
        <div className="h-3.5 w-3.5 flex-shrink-0 rounded-full border border-[color:var(--color-border)] bg-transparent relative overflow-hidden">
          <div className="absolute inset-0 bg-red-500/40 transform rotate-45" />
        </div>
      ),
    },
  ];

  // 1. Brand Colors yang aktif dan terdefinisi di config
  const brandKeys = Object.keys(DEFAULT_BRAND_COLORS || {}).map((k) => ({
    key: k,
    label: k,
  }));

  // Gabungan: Theme Slots, Brand Colors, dan Base Colors
  const allGroups = [
    ...THEME_SLOT_KEYS,
    ...brandKeys,
    ...BASE_COLOR_KEYS,
  ];

  for (const { key, label } of allGroups) {
    // Validasi apakah warna dasar terdefinisi
    let baseHex: string | undefined;
    try {
      baseHex = resolveBaseHex(key);
    } catch {
      baseHex = undefined;
    }

    if (!baseHex || baseHex === 'transparent') {
      continue;
    }

    for (const { suffix, label: shadeLabel } of SHADES) {
      const token = `${key}${suffix}`;
      const cssVar = `var(--color-${token})`;
      let hex: string | undefined;
      try {
        hex = resolveBaseHex(token);
      } catch {
        hex = undefined;
      }

      // Jangan tampilkan jika tidak ada nilainya / transparan
      if (!hex || hex === 'transparent') {
        continue;
      }

      options.push({
        value: cssVar,
        name: `${label}${shadeLabel}`,
        inlineIcon: (
          <div
            className="h-3.5 w-3.5 flex-shrink-0 rounded-full border border-[color:var(--color-border)] shadow-xs"
            style={{ backgroundColor: hex }}
          />
        ),
      });
    }
  }

  return options;
};

export const THEME_COLOR_OPTIONS: SelectOption[] = buildThemeColorOptions();

/**
 * Komponen Pemilih Warna Terpadu UI Kit (Semantic Tokens dengan Variasi Shades + Kustom Hex Alpha).
 */
export const ColorControl: React.FC<ColorControlProps> = ({
  value = 'var(--color-border)',
  onChange,
  label = 'Warna',
  disabled = false,
  className = '',
  allowTransparent = true,
  alpha = true,
  defaultMode,
}) => {
  const isPresetValue = React.useMemo(() => {
    if (!value) return true;
    return (
      value.startsWith('var(--color-') ||
      value === 'transparent' ||
      THEME_COLOR_OPTIONS.some((opt) => opt.value === value || opt.name === value)
    );
  }, [value]);

  const [mode, setMode] = React.useState<'preset' | 'custom'>(() => {
    if (defaultMode) return defaultMode;
    return isPresetValue ? 'preset' : 'custom';
  });

  const handlePresetSelect = (val: any) => {
    if (onChange) {
      onChange(val);
    }
  };

  const handleCustomChange = (val: string) => {
    if (onChange) {
      onChange(val);
    }
  };

  // Normalisasi nilai untuk Select Tema
  const normalizedPresetValue = React.useMemo(() => {
    if (!value) return 'var(--color-border)';
    const found = THEME_COLOR_OPTIONS.find(
      (opt) => opt.value === value || opt.name === value || opt.value === `var(--color-${value})`
    );
    if (found) return found.value;
    return 'var(--color-border)';
  }, [value]);

  // Normalisasi nilai untuk InputColor Kustom
  const normalizedCustomValue = React.useMemo(() => {
    if (!value || value.startsWith('var(') || value === 'transparent') {
      return '#e2e8f0';
    }
    return value;
  }, [value]);

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-medium text-[color:var(--color-text-muted)] flex items-center gap-1">
          <span>{label}</span>
        </label>
        <SelectGroup
          size="xs"
          value={mode}
          onChange={(newMode) => setMode(newMode as 'preset' | 'custom')}
          options={[
            { label: 'Tema UI Kit', value: 'preset' },
            { label: 'Kustom Hex', value: 'custom' },
          ]}
        />
      </div>

      {mode === 'preset' ? (
        <Select
          size="sm"
          searchable={true}
          placeholder="Pilih warna tema..."
          searchPlaceholder="Cari warna (mis: color_1, darker)..."
          value={normalizedPresetValue}
          onChange={handlePresetSelect}
          options={
            allowTransparent
              ? THEME_COLOR_OPTIONS
              : THEME_COLOR_OPTIONS.filter((opt) => opt.value !== 'transparent')
          }
          disabled={disabled}
        />
      ) : (
        <InputColor
          value={normalizedCustomValue}
          onChange={handleCustomChange}
          size="sm"
          allowTransparent={allowTransparent}
          alpha={alpha}
          disabled={disabled}
        />
      )}
    </div>
  );
};
