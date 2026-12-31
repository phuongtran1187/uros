import { readFileSync } from 'fs';
import { join } from 'path';

import { DEFAULT_APPEARANCE } from './appearance';
import { contrastRatio } from './contrast';
import { ACCENTS, MODES, NEUTRALS, themeVars, type Mode } from './presets';

const combos = ACCENTS.flatMap((accent) =>
  NEUTRALS.flatMap((neutral) =>
    MODES.map((mode) => ({ accent, neutral, mode, radius: 'md' as const })),
  ),
);

describe.each(combos)('$accent accent, $neutral neutral, $mode', ({ mode, ...choice }) => {
  const v = themeVars(choice, mode) as Record<string, string>;
  const ratio = (fg: string, bg: string) => contrastRatio(v[fg], v[bg]);

  it('keeps white button labels readable (4.5:1)', () => {
    expect(ratio('--color-on-brand', '--color-brand')).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['--color-bg', '--color-surface-1'])('keeps text readable on %s', (bg) => {
    expect(ratio('--color-fg', bg)).toBeGreaterThanOrEqual(7);
    expect(ratio('--color-fg-secondary', bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--color-brand-fg', bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--color-gain-fg', bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--color-loss-fg', bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps tertiary text at least 3:1 on the background', () => {
    expect(ratio('--color-fg-tertiary', '--color-bg')).toBeGreaterThanOrEqual(3);
  });
});

describe('src/global.css', () => {
  const css = readFileSync(join(__dirname, '..', 'global.css'), 'utf8');

  it.each(MODES)('holds the default appearance for %s', (mode: Mode) => {
    const { '--radius': radius, ...expected } = themeVars(DEFAULT_APPEARANCE, mode);
    const actual = variablesIn(css, mode);
    expect(css).toContain(`--radius: ${radius}px;`);
    for (const [name, value] of Object.entries(expected)) {
      // Hex is case-insensitive (Prettier lowercases it in CSS).
      expect({ name, value: actual[name]?.toUpperCase() }).toEqual({
        name,
        value: String(value).toUpperCase(),
      });
    }
  });
});

/** Literal (non-alias) variables declared inside `@variant <mode> { … }`. */
function variablesIn(css: string, mode: Mode): Record<string, string> {
  const block = css.match(new RegExp(`@variant ${mode}\\s*{([^}]*)}`))?.[1] ?? '';
  const vars: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    if (!value.startsWith('var(')) vars[name] = value.trim();
  }
  return vars;
}
