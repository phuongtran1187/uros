/** Pure value maths for Slider: clamping, stepping and fraction mapping. */

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Decimal places of a step, so 0.1 steps don't produce 0.30000000000000004. */
function decimals(n: number) {
  const s = String(n);
  const dot = s.indexOf('.');
  return dot === -1 ? 0 : s.length - dot - 1;
}

/** Nearest valid value: on the step grid from `min`, inside [min, max]. */
export function snapToStep(value: number, min: number, max: number, step: number) {
  if (max <= min) return min;
  const clamped = clamp(value, min, max);
  if (!(step > 0)) return clamped;
  const snapped = min + Math.round((clamped - min) / step) * step;
  const places = Math.max(decimals(step), decimals(min));
  return clamp(Number(snapped.toFixed(places)), min, max);
}

/** 0..1 position of a value on the track. */
export function valueToFraction(value: number, min: number, max: number) {
  if (max <= min) return 0;
  return clamp((value - min) / (max - min), 0, 1);
}

/** Snapped value for a 0..1 track position. */
export function fractionToValue(fraction: number, min: number, max: number, step: number) {
  return snapToStep(min + clamp(fraction, 0, 1) * (max - min), min, max, step);
}

/** Next value for a keyboard or accessibility action. */
export function stepValue(
  value: number,
  action: 'increment' | 'decrement' | 'home' | 'end' | 'pageUp' | 'pageDown',
  min: number,
  max: number,
  step: number,
) {
  const page = Math.max(step, (max - min) / 10);
  switch (action) {
    case 'increment':
      return snapToStep(value + step, min, max, step);
    case 'decrement':
      return snapToStep(value - step, min, max, step);
    case 'pageUp':
      return snapToStep(value + page, min, max, step);
    case 'pageDown':
      return snapToStep(value - page, min, max, step);
    case 'home':
      return min;
    case 'end':
      return snapToStep(max, min, max, step);
  }
}
