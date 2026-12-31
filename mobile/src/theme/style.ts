// Tier 3: the style axis decides fills vs borders and control shapes.
// Corner sizes come from the radius scale (rounded-sm…xl), set by --radius.

export const STYLES = ['soft', 'outline'] as const;
export type StyleName = (typeof STYLES)[number];

export type StyleTokens = {
  /** Card and panel surface. */
  card: string;
  /** Text inputs, selects, date fields. */
  control: string;
  /** Shape of buttons and icon buttons. */
  button: string;
  /** Chips and filter pills. */
  chip: string;
  /** Bottom sheets and dialogs. */
  sheet: string;
};

export const STYLE_TOKENS = {
  soft: {
    card: 'rounded-lg bg-surface-1 border border-hairline dark:border-transparent',
    control: 'rounded-md bg-surface-2 border border-transparent',
    button: 'rounded-full',
    chip: 'rounded-full bg-surface-2',
    sheet: 'rounded-t-xl bg-surface-1',
  },
  outline: {
    card: 'rounded-lg bg-bg border border-hairline',
    control: 'rounded-md bg-bg border border-hairline',
    button: 'rounded-md',
    chip: 'rounded-md bg-bg border border-hairline',
    sheet: 'rounded-t-xl bg-bg border-t border-hairline',
  },
} as const satisfies Record<StyleName, StyleTokens>;
