import * as React from 'react';
import { Image as RNImage } from 'react-native';

import { cn } from '@/lib/utils';

type ImageProps = Omit<React.ComponentProps<typeof RNImage>, 'alt'> & {
  /** Required: describes the image, or '' when it is purely decorative. */
  alt: string;
  /** width / height, e.g. 16 / 9. Without it the parent sizes the image. */
  aspect?: number;
};

function Image({ className, alt, aspect, style, resizeMode = 'cover', ...props }: ImageProps) {
  return (
    <RNImage
      accessible={alt !== ''}
      accessibilityLabel={alt || undefined}
      alt={alt}
      resizeMode={resizeMode}
      className={cn('w-full bg-surface-2', className)}
      style={[aspect ? { aspectRatio: aspect } : null, style]}
      {...props}
    />
  );
}

export { Image };
export type { ImageProps };
