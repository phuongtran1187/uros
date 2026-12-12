import { View, type ViewProps } from 'react-native';

import { cn } from '@/lib/utils';

/* Geometry mirrors assets/brand/UrosLogo.jsx — one spec, two renderers.
   Never hand-place a square; change the spec and both follow. */

type Cell = readonly [x: number, y: number];

/** 5x5 block with a 2x2 notch at rows 1-2 / cols 1-2. That notch is the O. */
function oCells(step: number): Cell[] {
  const out: Cell[] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const notch = (r === 1 || r === 2) && (c === 1 || c === 2);
      if (!notch) out.push([c * step, r * step]);
    }
  }
  return out;
}

/** Mark: unit 18, gap 3 -> 102x102. */
const MARK_CELLS = oCells(21);
const MARK_BOX = 102;
const MARK_UNIT = 18;

/** Wordmark: unit 14, inner gap 3 -> step 17, glyph gap 10 -> 256x85. */
const WORD_BOX = { w: 256, h: 85 };
const WORD_UNIT = 14;

const GLYPHS: { dx: number; cells: Cell[]; mark?: boolean }[] = [
  { dx: 0, cells: [[0, 17], [0, 34], [0, 51], [0, 68], [34, 17], [34, 34], [34, 51], [17, 68], [34, 68]] },
  { dx: 58, cells: [[0, 17], [0, 34], [0, 51], [0, 68], [17, 17], [34, 17], [17, 34]] },
  { dx: 116, cells: oCells(17), mark: true },
  { dx: 208, cells: [[0, 17], [17, 17], [34, 17], [0, 34], [0, 51], [17, 51], [34, 51], [34, 68]] },
];

type SquaresProps = {
  cells: Cell[];
  unit: number;
  scale: number;
  dx?: number;
  className: string;
};

function Squares({ cells, unit, scale, dx = 0, className }: SquaresProps) {
  const side = unit * scale;
  return (
    <>
      {cells.map(([x, y]) => (
        <View
          key={`${x},${y}`}
          className={cn('absolute', className)}
          style={{ left: (x + dx) * scale, top: y * scale, width: side, height: side }}
        />
      ))}
    </>
  );
}

type MarkProps = Omit<ViewProps, 'style'> & {
  /** Edge length in px. Below 16 the notch closes up and it stops reading as an O. */
  size?: number;
  /** Square colour. Pink on every neutral surface; pass `bg-on-brand` on pink. */
  markClassName?: string;
};

/** The O mark — app chrome, avatars, loading states. */
function UrosMark({ size = 32, className, markClassName = 'bg-brand', ...props }: MarkProps) {
  const scale = size / MARK_BOX;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="urOs"
      className={className}
      style={{ width: size, height: size }}
      {...props}>
      <Squares cells={MARK_CELLS} unit={MARK_UNIT} scale={scale} className={markClassName} />
    </View>
  );
}

type WordmarkProps = Omit<ViewProps, 'style'> & {
  /** Width in px. Minimum 96 — below that use the mark alone. */
  size?: number;
  /** u / r / s colour. */
  glyphClassName?: string;
  /** The O. Pink on every neutral surface; pass `bg-on-brand` on pink. */
  markClassName?: string;
};

/** The full wordmark. The O never takes a gain/loss colour. */
function UrosWordmark({
  size = 128,
  className,
  glyphClassName = 'bg-fg',
  markClassName = 'bg-brand',
  ...props
}: WordmarkProps) {
  const scale = size / WORD_BOX.w;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="urOs"
      className={className}
      style={{ width: size, height: WORD_BOX.h * scale }}
      {...props}>
      {GLYPHS.map((glyph) => (
        <Squares
          key={glyph.dx}
          cells={glyph.cells}
          unit={WORD_UNIT}
          scale={scale}
          dx={glyph.dx}
          className={glyph.mark ? markClassName : glyphClassName}
        />
      ))}
    </View>
  );
}

export { UrosMark, UrosWordmark };
