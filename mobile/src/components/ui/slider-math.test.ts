import { clamp, fractionToValue, snapToStep, stepValue, valueToFraction } from './slider-math';

describe('slider math', () => {
  it('clamps', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
  });

  it('snaps to the step grid and bounds', () => {
    expect(snapToStep(37, 0, 100, 5)).toBe(35);
    expect(snapToStep(38, 0, 100, 5)).toBe(40);
    expect(snapToStep(150, 0, 100, 5)).toBe(100);
    expect(snapToStep(-3, 0, 100, 5)).toBe(0);
  });

  it('steps from min, not from zero', () => {
    expect(snapToStep(12, 10, 50, 10)).toBe(10);
    expect(snapToStep(16, 10, 50, 10)).toBe(20);
  });

  it('avoids float noise', () => {
    expect(snapToStep(0.3, 0, 1, 0.1)).toBe(0.3);
    expect(snapToStep(0.7000001, 0, 1, 0.1)).toBe(0.7);
  });

  it('handles degenerate ranges and steps', () => {
    expect(snapToStep(5, 3, 3, 1)).toBe(3);
    expect(snapToStep(2.4, 0, 10, 0)).toBe(2.4);
  });

  it('maps fractions both ways', () => {
    expect(valueToFraction(25, 0, 100)).toBe(0.25);
    expect(valueToFraction(5, 5, 5)).toBe(0);
    expect(fractionToValue(0.5, 0, 100, 10)).toBe(50);
    expect(fractionToValue(1.4, 0, 100, 10)).toBe(100);
    expect(fractionToValue(0.04, 0, 100, 10)).toBe(0);
  });

  it('steps for keyboard and accessibility actions', () => {
    expect(stepValue(50, 'increment', 0, 100, 5)).toBe(55);
    expect(stepValue(100, 'increment', 0, 100, 5)).toBe(100);
    expect(stepValue(0, 'decrement', 0, 100, 5)).toBe(0);
    expect(stepValue(50, 'home', 0, 100, 5)).toBe(0);
    expect(stepValue(50, 'end', 0, 100, 5)).toBe(100);
    expect(stepValue(50, 'pageUp', 0, 100, 5)).toBe(60);
    expect(stepValue(50, 'pageDown', 0, 100, 5)).toBe(40);
  });
});
