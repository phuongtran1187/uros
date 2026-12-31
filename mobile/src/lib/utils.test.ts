import { cn } from './utils';

describe('cn', () => {
  it('drops falsy values and keeps the last conflicting utility', () => {
    expect(cn('p-2 text-fg', false && 'hidden', undefined, 'p-4')).toBe('text-fg p-4');
  });
});

describe('cn with urOS font sizes', () => {
  it('keeps a colour next to a custom size', () => {
    expect(cn('text-fg-tertiary', 'text-caption')).toBe('text-fg-tertiary text-caption');
  });

  it('lets a later size replace an earlier one', () => {
    expect(cn('text-base text-fg', 'text-title')).toBe('text-fg text-title');
  });
});
