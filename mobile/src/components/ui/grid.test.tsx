import { gridBasis, GRID_GAP_PX } from './grid';

describe('gridBasis', () => {
  it('splits the row evenly', () => {
    expect(gridBasis(2)).toBe('50%');
    expect(gridBasis(4)).toBe('25%');
    expect(gridBasis(3)).toBe(`${100 / 3}%`);
  });

  it('keeps every gap on the 4 px grid', () => {
    for (const px of Object.values(GRID_GAP_PX)) expect(px % 4).toBe(0);
  });
});
