import { cn } from './utils';

describe('cn', () => {
  it('drops falsy values and keeps the last conflicting utility', () => {
    expect(cn('p-2 text-fg', false && 'hidden', undefined, 'p-4')).toBe('text-fg p-4');
  });
});
