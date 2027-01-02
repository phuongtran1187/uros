// Semantic tones (neutral, brand, gain, loss, warning, info) → classes. Specs
// carry tones, never colours; brand follows the accent, the rest are fixed.

export const TONES = ['neutral', 'brand', 'gain', 'loss', 'warning', 'info'] as const;
export type Tone = (typeof TONES)[number];

export type ToneClasses = {
  /** Full-strength fill: dots, swatches, bars. */
  solid: string;
  /** Tinted background behind an icon or a message. */
  soft: string;
  /** Text and icon colour on bg or a soft fill. */
  fg: string;
  /** Border for a soft-filled surface. */
  border: string;
  /** The matching Text tone. */
  text: 'secondary' | 'brand' | 'gain' | 'loss' | 'warning' | 'info';
};

export const TONE_CLASSES = {
  neutral: {
    solid: 'bg-fg-tertiary',
    soft: 'bg-surface-2',
    fg: 'text-fg-secondary',
    border: 'border-hairline',
    text: 'secondary',
  },
  brand: {
    solid: 'bg-brand',
    soft: 'bg-brand-weak',
    fg: 'text-brand-fg',
    border: 'border-brand/40',
    text: 'brand',
  },
  gain: {
    solid: 'bg-gain',
    soft: 'bg-gain/15',
    fg: 'text-gain-fg',
    border: 'border-gain/40',
    text: 'gain',
  },
  loss: {
    solid: 'bg-loss',
    soft: 'bg-loss/15',
    fg: 'text-loss-fg',
    border: 'border-loss/40',
    text: 'loss',
  },
  warning: {
    solid: 'bg-warning',
    soft: 'bg-warning/15',
    fg: 'text-warning',
    border: 'border-warning/40',
    text: 'warning',
  },
  info: {
    solid: 'bg-info',
    soft: 'bg-info/15',
    fg: 'text-info',
    border: 'border-info/40',
    text: 'info',
  },
} as const satisfies Record<Tone, ToneClasses>;
