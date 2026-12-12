/* urOs brand marks as React components — no dependencies, no CSS.
   Geometry is generated from the 5-row grid spec: 5x5 cells, 2x2 notch
   at rows 1-2 / cols 1-2. Scale by setting `size`; never rebuild by hand. */

const MARK_CELLS = (() => {
  const out = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const notch = (r === 1 || r === 2) && (c === 1 || c === 2);
    if (!notch) out.push([c * 21, r * 21]);
  }
  return out;
})();

const WORD = {
  u: [[0,17],[0,34],[0,51],[0,68],[34,17],[34,34],[34,51],[17,68],[34,68]],
  r: [[0,17],[0,34],[0,51],[0,68],[17,17],[34,17],[17,34]],
  s: [[0,17],[17,17],[34,17],[0,34],[0,51],[17,51],[34,51],[34,68]],
  O: (() => {
    const out = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const notch = (r === 1 || r === 2) && (c === 1 || c === 2);
      if (!notch) out.push([c * 17, r * 17]);
    }
    return out;
  })(),
};

const rects = (cells, w) => cells.map(([x, y], i) => (
  <rect key={i} x={x} y={y} width={w} height={w} />
));

/** The O mark. Use for app icons, favicons, avatars, loading states. */
export function UrosMark({ size = 32, color = "#FF2D87", ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 102 102" role="img" aria-label="urOs" {...rest}>
      <g fill={color}>{rects(MARK_CELLS, 18)}</g>
    </svg>
  );
}

/** The full wordmark. `color` drives u/r/s; the O is always `markColor`.
    On a pink surface pass markColor="#FFFFFF". */
export function UrosWordmark({ size = 128, color = "currentColor", markColor = "#FF2D87", ...rest }) {
  const h = (size / 256) * 85;
  return (
    <svg width={size} height={h} viewBox="0 0 256 85" role="img" aria-label="urOs" {...rest}>
      <g fill={color}>{rects(WORD.u, 14)}</g>
      <g fill={color} transform="translate(58,0)">{rects(WORD.r, 14)}</g>
      <g fill={markColor} transform="translate(116,0)">{rects(WORD.O, 14)}</g>
      <g fill={color} transform="translate(208,0)">{rects(WORD.s, 14)}</g>
    </svg>
  );
}
