export type StyleUnit = 'px' | '%' | 'rem' | 'em';

export interface StyleUnitSpec {
  min: number;
  max: number;
  step: number;
  presets: number[];
}

export const DEFAULT_STYLE_UNIT_SPECS: Record<StyleUnit, StyleUnitSpec> = {
  px: { min: 0, max: 120, step: 2, presets: [0, 8, 16, 24, 32, 48] },
  '%': { min: 0, max: 50, step: 1, presets: [0, 5, 10, 20, 25, 50] },
  rem: { min: 0, max: 8, step: 0.25, presets: [0, 0.5, 1, 1.5, 2, 3] },
  em: { min: 0, max: 8, step: 0.25, presets: [0, 0.5, 1, 1.5, 2, 3] },
};

export const DEFAULT_RADIUS_UNIT_SPECS: Record<StyleUnit, StyleUnitSpec> = {
  px: { min: 0, max: 64, step: 2, presets: [0, 4, 8, 16, 24, 32] },
  '%': { min: 0, max: 50, step: 5, presets: [0, 10, 25, 50] },
  rem: { min: 0, max: 4, step: 0.25, presets: [0, 0.25, 0.5, 1, 1.5, 2] },
  em: { min: 0, max: 4, step: 0.25, presets: [0, 0.25, 0.5, 1, 1.5, 2] },
};

export interface CornerRadiusValue {
  mode?: 'all' | 'custom';
  unit?: StyleUnit;
  all?: number;
  topLeft?: number;
  topRight?: number;
  bottomRight?: number;
  bottomLeft?: number;
}

export interface SpacingValue {
  mode?: 'all' | 'custom';
  unit?: StyleUnit;
  all?: number;
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface BorderValue {
  mode?: 'all' | 'custom';
  style?: 'none' | 'solid' | 'dashed' | 'dotted';
  width?: number;
  widthTop?: number;
  widthRight?: number;
  widthBottom?: number;
  widthLeft?: number;
  unit?: StyleUnit;
  color?: string;
}

/**
 * Format CornerRadiusValue atau angka tunggal menjadi string CSS `border-radius`.
 */
export function formatCornerRadiusCSS(val?: number | CornerRadiusValue): string {
  if (val === undefined || val === null) return '0px';
  if (typeof val === 'number') return `${val}px`;
  const unit = val.unit || 'px';
  if (val.mode === 'custom') {
    const tl = val.topLeft ?? 0;
    const tr = val.topRight ?? 0;
    const br = val.bottomRight ?? 0;
    const bl = val.bottomLeft ?? 0;
    return `${tl}${unit} ${tr}${unit} ${br}${unit} ${bl}${unit}`;
  }
  return `${val.all ?? 0}${unit}`;
}

/**
 * Format SpacingValue atau angka tunggal menjadi string CSS spacing (margin/padding).
 */
export function formatSpacingCSS(val?: number | SpacingValue): string {
  if (val === undefined || val === null) return '0px';
  if (typeof val === 'number') return `${val}px`;
  const unit = val.unit || 'px';
  if (val.mode === 'custom') {
    const t = val.top ?? 0;
    const r = val.right ?? 0;
    const b = val.bottom ?? 0;
    const l = val.left ?? 0;
    return `${t}${unit} ${r}${unit} ${b}${unit} ${l}${unit}`;
  }
  return `${val.all ?? 0}${unit}`;
}

/**
 * Format BorderValue menjadi string CSS border.
 */
export function formatBorderCSS(val?: BorderValue): string {
  if (!val || val.style === 'none') return 'none';
  const unit = val.unit || 'px';
  const style = val.style || 'solid';
  const color = val.color || 'var(--color-border)';
  if (val.mode === 'custom') {
    const t = val.widthTop ?? 0;
    const r = val.widthRight ?? 0;
    const b = val.widthBottom ?? 0;
    const l = val.widthLeft ?? 0;
    return `${t}${unit} ${r}${unit} ${b}${unit} ${l}${unit} ${style} ${color}`;
  }
  const width = val.width ?? 1;
  return `${width}${unit} ${style} ${color}`;
}
