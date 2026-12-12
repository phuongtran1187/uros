import { createContext, useContext } from 'react';


export const DENSITIES = ['comfortable', 'compact'] as const;
export type Density = (typeof DENSITIES)[number];

export type DensityTokens = {
  screen: string;
  sectionGap: string;
  card: string;
  cardGap: string;
  row: string;
  rowGap: string;
  button: { sm: string; md: string; lg: string };
  input: string;
  chip: string;
};

export const densityTokens = {
  comfortable: {
    screen: 'px-5',
    sectionGap: 'gap-5',  // 20 — spec sectionY
    card: 'p-5',          // 20 — spec cardPad
    cardGap: 'gap-4',
    row: 'py-3',          // 12 — spec rowY
    rowGap: 'gap-3',
    button: {
      sm: 'h-8 px-4',     // 32 — spec
      md: 'h-10 px-5',    // 40 — spec btnH
      lg: 'h-12 px-6',    // 48 — spec --button-height-lg.
                          // tokens.js says 52; the CSS is normative and the
                          // handoff flags 52 as drift, so 48 wins.
    },
    input: 'h-11 px-4',   // 44 — spec --input-height
    chip: 'h-8 px-4',     // 32 — spec chipH
  },
  compact: {
    screen: 'px-4',
    sectionGap: 'gap-3.5',
    card: 'p-4',          // 16 — spec cardPad
    cardGap: 'gap-3',
    row: 'py-2',          // 8 — spec rowY
    rowGap: 'gap-2',
    button: {
      sm: 'h-8 px-3',     // 32 — floored; already the spec's smallest
      md: 'h-9 px-4',     // 36 — spec btnH
      lg: 'h-11 px-5',    // 44 — spec btnHLg
    },
    input: 'h-9 px-3',
    chip: 'h-7 px-3',     // 28 — spec chipH
  },
} satisfies Record<Density, DensityTokens>;

export const DensityContext = createContext<Density>('comfortable');

/** Read the active density's component tokens. Call inside the provider. */
export function useDensity() {
  const density = useContext(DensityContext);
  return { density, d: densityTokens[density] };
}
