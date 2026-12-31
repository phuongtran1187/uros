// Tier 3: density changes which spacing step a component uses, not the scale.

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
  /** Items of a segmented control (ToggleGroup): narrower than buttons. */
  segment: { sm: string; md: string; lg: string };
  input: string;
  chip: string;
};

export const DENSITY_TOKENS = {
  comfortable: {
    screen: 'px-5',
    sectionGap: 'gap-5',
    card: 'p-5',
    cardGap: 'gap-4',
    row: 'py-3',
    rowGap: 'gap-3',
    button: { sm: 'h-8 px-4', md: 'h-10 px-5', lg: 'h-12 px-6' },
    segment: { sm: 'min-h-8 px-2.5', md: 'min-h-9 px-3', lg: 'min-h-11 px-4' },
    input: 'h-11 px-4',
    chip: 'h-8 px-4',
  },
  compact: {
    screen: 'px-4',
    sectionGap: 'gap-3.5',
    card: 'p-4',
    cardGap: 'gap-3',
    row: 'py-2',
    rowGap: 'gap-2',
    button: { sm: 'h-8 px-3', md: 'h-9 px-4', lg: 'h-11 px-5' },
    segment: { sm: 'min-h-7 px-2', md: 'min-h-8 px-2.5', lg: 'min-h-10 px-3' },
    input: 'h-9 px-3',
    chip: 'h-7 px-3',
  },
} as const satisfies Record<Density, DensityTokens>;
