import type { ReactNode } from 'react';

import { ButtonRow } from '@/components/patterns/button-row';
import { Callout } from '@/components/patterns/callout';
import { EmptyState } from '@/components/patterns/empty-state';
import { ListRow } from '@/components/patterns/list-row';
import { QuickAdd } from '@/components/patterns/quick-add';
import { Section } from '@/components/patterns/section';
import { Stat } from '@/components/patterns/stat';
import { StreakDots } from '@/components/patterns/streak-dots';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Grid } from '@/components/ui/grid';
import { Icon } from '@/components/ui/icon';
import { Image } from '@/components/ui/image';
import { ProgressBar } from '@/components/ui/progress';
import { ProgressRing } from '@/components/ui/progress-ring';
import { Separator } from '@/components/ui/separator';
import { Stack } from '@/components/ui/stack';
import { Text } from '@/components/ui/text';
import { ValueText } from '@/components/ui/value-text';

import type * as Spec from './generated/catalog-types';

export type RenderContext = {
  children: ReactNode;
  /** Runs the node's action, or undefined when the node has none. */
  onAction?: () => void;
  resolveImageUri: (uri: string) => string | undefined;
  /** Plain text to show when this node can't render (from node.fallback). */
  fallbackText?: string;
};

type Renderer<P> = (props: P, ctx: RenderContext) => ReactNode;

const RING_SIZE = { sm: 36, md: 56, lg: 80 } as const;

/**
 * Catalog type@version → how to draw it with the app's components. Props
 * arrive already checked against the component's JSON Schema.
 */
export const REGISTRY: Record<string, Renderer<never>> = {
  'Stack@1': ((p: Spec.StackProps, { children }) => (
    <Stack {...p}>{children}</Stack>
  )) as Renderer<never>,
  'Grid@1': ((p: Spec.GridProps, { children }) => (
    <Grid {...p}>{children}</Grid>
  )) as Renderer<never>,
  'Card@1': ((_p: Spec.CardProps, { children, onAction }) => (
    <Card onPress={onAction} accessibilityRole={onAction ? 'button' : undefined}>
      {children}
    </Card>
  )) as Renderer<never>,
  'Text@1': ((p: Spec.TextProps) => (
    <Text variant={p.variant} tone={p.tone} numberOfLines={p.lines}>
      {p.text}
    </Text>
  )) as Renderer<never>,
  'ValueText@1': ((p: Spec.ValueTextProps) => <ValueText {...p} />) as Renderer<never>,
  'Button@1': ((p: Spec.ButtonProps, { onAction }) => (
    <Button variant={p.variant} size={p.size} onPress={onAction} disabled={!onAction}>
      {p.icon ? <Icon name={p.icon} className="size-4" /> : null}
      <Text>{p.label}</Text>
    </Button>
  )) as Renderer<never>,
  'Badge@1': ((p: Spec.BadgeProps) => (
    <Badge tone={p.tone} variant={p.variant}>
      <Text>{p.text}</Text>
    </Badge>
  )) as Renderer<never>,
  'Image@1': ((p: Spec.ImageProps, { resolveImageUri }) => {
    const uri = resolveImageUri(p.uri);
    // An image the app may not load shows its description instead.
    if (!uri)
      return (
        <Text tone="tertiary" variant="caption">
          {p.alt}
        </Text>
      );
    return <Image source={{ uri }} alt={p.alt} aspect={p.aspect} />;
  }) as Renderer<never>,
  'Separator@1': ((p: Spec.SeparatorProps) => (
    <Separator orientation={p.orientation} />
  )) as Renderer<never>,
  'ProgressBar@1': ((p: Spec.ProgressBarProps) => <ProgressBar {...p} />) as Renderer<never>,
  'ProgressRing@1': ((p: Spec.ProgressRingProps) => (
    <ProgressRing
      value={p.value}
      max={p.max}
      tone={p.tone}
      label={p.label}
      size={RING_SIZE[p.size ?? 'md']}
    />
  )) as Renderer<never>,
  'ListRow@1': ((p: Spec.ListRowProps, { onAction }) => (
    <ListRow {...p} onPress={onAction} />
  )) as Renderer<never>,
  'Stat@1': ((p: Spec.StatProps) => <Stat {...p} />) as Renderer<never>,
  'Callout@1': ((p: Spec.CalloutProps) => <Callout {...p} />) as Renderer<never>,
  'EmptyState@1': ((p: Spec.EmptyStateProps, { onAction }) => (
    <EmptyState {...p} onAction={onAction} />
  )) as Renderer<never>,
  'StreakDots@1': ((p: Spec.StreakDotsProps) => <StreakDots {...p} />) as Renderer<never>,
  'ButtonRow@1': ((p: Spec.ButtonRowProps, { children }) => (
    <ButtonRow align={p.align}>{children}</ButtonRow>
  )) as Renderer<never>,
  // Without an action there is nothing to add, so it shows disabled.
  'QuickAdd@1': ((p: Spec.QuickAddProps, { onAction }) => (
    <QuickAdd {...p} onPress={onAction} disabled={!onAction} />
  )) as Renderer<never>,
  'Section@1': ((p: Spec.SectionProps, { children, onAction }) => (
    <Section {...p} onTrailingPress={onAction}>
      {children}
    </Section>
  )) as Renderer<never>,
};
