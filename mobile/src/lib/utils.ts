import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// tailwind-merge must know our font sizes (src/global.css), or it treats
// `text-caption` as a colour and drops the real colour class.
const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: ['display-l', 'display', 'title', 'body-l', 'body', 'caption', 'overline'] },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
