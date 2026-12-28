import * as AvatarPrimitive from '@rn-primitives/avatar';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const avatarVariants = cva('relative flex shrink-0 overflow-hidden rounded-full', {
  variants: { size: { sm: 'size-6', md: 'size-8', lg: 'size-12' } },
  defaultVariants: { size: 'md' },
});

const avatarTextVariants = cva('font-sans-medium text-fg-secondary', {
  variants: { size: { sm: 'text-overline', md: 'text-caption', lg: 'text-body-l' } },
  defaultVariants: { size: 'md' },
});

type AvatarSize = NonNullable<VariantProps<typeof avatarVariants>['size']>;

/** 'Nguyễn Văn An' becomes 'NA': first and last word, upper-cased. */
function initialsOf(name: string, max = 2): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const picked = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]];
  return picked
    .map((w) => Array.from(w)[0])
    .join('')
    .slice(0, max)
    .toLocaleUpperCase();
}

type AvatarProps = Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, 'alt'> &
  VariantProps<typeof avatarVariants> & {
    /** Image URL; initials show while it loads or when it is missing or fails. */
    src?: string | null;
    /** Full name: source of the initials and the accessible label. */
    name: string;
  };

function Avatar({ className, size = 'md', src, name, ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      alt={name}
      accessibilityLabel={name}
      className={cn(avatarVariants({ size }), className)}
      {...props}
    >
      {src ? (
        <AvatarPrimitive.Image source={{ uri: src }} className="aspect-square size-full" />
      ) : null}
      <AvatarPrimitive.Fallback className="flex size-full flex-row items-center justify-center bg-surface-2">
        <Text className={avatarTextVariants({ size })}>{initialsOf(name)}</Text>
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

export { Avatar, avatarVariants, initialsOf };
export type { AvatarProps, AvatarSize };
