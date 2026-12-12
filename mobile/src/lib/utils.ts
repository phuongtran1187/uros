import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const twMerge = extendTailwindMerge({
  override: {
    classGroups: {
      'font-size': [
        { text: ['display-l', 'display', 'title', 'body-l', 'body', 'caption', 'overline'] },
      ],
      'font-family': [{ font: ['sans', 'sans-medium'] }],
      'font-weight': [],
      rounded: [{ rounded: ['none', 'xs', 'sm', 'md', 'input', 'lg', 'xl', 'pill', 'radius'] }],
      shadow: [{ shadow: ['none', 'ring'] }],
      duration: [{ duration: ['fast', 'base', 'slow'] }],
      ease: [{ ease: ['out', 'in-out'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
