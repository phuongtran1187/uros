import { X } from 'lucide-react-native';
import * as React from 'react';
import { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icon-names';
import { Link } from '@/components/ui/link';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useStyle } from '@/theme/appearance';
import { TONE_CLASSES, type Tone } from '@/theme/tones';

// State: the caller owns the queue (useToasts below); a toast asks to be
// removed through onDismiss after its duration, on the close button or on its
// action. Motion: rises in and sinks out; with reduced motion it just appears.
// Alternatives: no swipe; the close button dismisses.

export type ToastItem = {
  id: string;
  title: string;
  description?: string;
  tone?: Tone;
  action?: { label: string; onPress: () => void };
  /** Milliseconds before it goes; 0 keeps it until closed. Default 4000. */
  durationMs?: number;
};

const ICON: Record<Tone, IconName> = {
  neutral: 'info',
  brand: 'sparkles',
  gain: 'check-circle',
  loss: 'alert-triangle',
  warning: 'alert-triangle',
  info: 'info',
};

type ToastProps = {
  toast: ToastItem;
  onDismiss: (id: string) => void;
  /** Screen-reader label of the close button. */
  dismissLabel: string;
};

/** One message: icon, title, optional description and action, close button. */
function Toast({ toast, onDismiss, dismissLabel }: ToastProps) {
  const style = useStyle();
  const { id, title, description, tone = 'neutral', action, durationMs = 4000 } = toast;

  React.useEffect(() => {
    AccessibilityInfo.announceForAccessibility(description ? `${title}. ${description}` : title);
  }, [title, description]);

  React.useEffect(() => {
    if (durationMs <= 0) return;
    const timer = setTimeout(() => onDismiss(id), durationMs);
    return () => clearTimeout(timer);
  }, [id, durationMs, onDismiss]);

  return (
    <Animated.View
      entering={FadeInDown.duration(200).reduceMotion(ReduceMotion.System)}
      exiting={FadeOutDown.duration(150).reduceMotion(ReduceMotion.System)}
      role="status"
      className={cn(
        'w-full flex-row items-start gap-3 px-4 py-3 shadow-lg shadow-black/20',
        style.card,
      )}
    >
      <Icon
        name={ICON[tone]}
        className={cn('mt-0.5 size-[18px]', TONE_CLASSES[tone].fg)}
        aria-hidden
      />
      <View className="min-w-0 flex-1 gap-0.5">
        <Text variant="label">{title}</Text>
        {description ? (
          <Text variant="caption" tone="secondary">
            {description}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Link
          onPress={() => {
            action.onPress();
            onDismiss(id);
          }}
          className="shrink-0 py-0.5 font-sans-medium"
        >
          {action.label}
        </Link>
      ) : null}
      <Pressable
        role="button"
        accessibilityLabel={dismissLabel}
        hitSlop={12}
        onPress={() => onDismiss(id)}
        className={cn(
          'mt-0.5 shrink-0 rounded-sm',
          Platform.select({
            web: 'cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-brand-ring',
            default: '',
          }),
        )}
      >
        <Icon as={X} className="size-4 text-fg-tertiary" />
      </Pressable>
    </Animated.View>
  );
}

type ToastStackProps = {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  dismissLabel: string;
  /** Space below the stack, e.g. the safe-area inset or tab bar height. */
  bottomOffset?: number;
};

/**
 * Where toasts appear: bottom centre on phones, bottom right on web. Place it
 * once, last inside the screen, so it floats above the content.
 */
function ToastStack({ toasts, onDismiss, dismissLabel, bottomOffset = 0 }: ToastStackProps) {
  if (toasts.length === 0) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{ bottom: bottomOffset + 16 }}
      className={cn(
        'absolute right-4 left-4 z-50 gap-2',
        Platform.select({ web: 'left-auto w-96 max-w-[calc(100%-32px)]', default: '' }),
      )}
    >
      {toasts.slice(-3).map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} dismissLabel={dismissLabel} />
      ))}
    </View>
  );
}

/** A toast queue for a screen: show() adds one, dismiss() removes it. Feed both to ToastStack. */
function useToasts() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const next = useRef(0);
  const show = useCallback((toast: Omit<ToastItem, 'id'> & { id?: string }) => {
    const id = toast.id ?? `toast-${next.current++}`;
    setToasts((list) => [...list.filter((t) => t.id !== id), { ...toast, id }]);
    return id;
  }, []);
  const dismiss = useCallback((id: string) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);
  return { toasts, show, dismiss };
}

export { Toast, ToastStack, useToasts };
export type { ToastProps, ToastStackProps };
