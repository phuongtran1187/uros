import * as React from 'react';
import { View } from 'react-native';

import { ScreenShell } from '@/components/layout/screen-shell';
import { EmptyState } from '@/components/patterns/empty-state';
import { Skeleton } from '@/components/ui/skeleton';

import { CatalogProvider, type Dispatch } from './catalog-context';
import { SpecView } from './spec-view';

type SpecScreenProps = {
  /** Where the screen's spec is: still loading, failed to load, or here. */
  status: 'loading' | 'error' | 'ready';
  /** The spec from the backend, unvalidated. Used when status is 'ready'. */
  spec?: unknown;
  dispatch: Dispatch;
  apiBaseUrl?: string;
  /** Shown while loading and when the spec has no title. */
  title?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Offline or stale-data banner. */
  banner?: React.ReactNode;
  headerTrailing?: React.ReactNode;
  overlay?: React.ReactNode;
  safeArea?: boolean;
  /** Error copy; the caller translates it. */
  errorTitle: string;
  errorBody?: string;
  retryLabel: string;
  onRetry?: () => void;
  strict?: boolean;
};

/** The spec's own title, if it is a string; the spec isn't validated yet here. */
function titleOf(spec: unknown): string | undefined {
  const title = (spec as { title?: unknown } | null)?.title;
  return typeof title === 'string' ? title : undefined;
}

/**
 * A server-driven screen: ScreenShell around a view spec, with loading and
 * error states. It lives in catalog/ because it uses the renderer.
 */
export function SpecScreen({
  status,
  spec,
  dispatch,
  apiBaseUrl,
  title,
  refreshing,
  onRefresh,
  banner,
  headerTrailing,
  overlay,
  safeArea,
  errorTitle,
  errorBody,
  retryLabel,
  onRetry,
  strict,
}: SpecScreenProps) {
  return (
    <ScreenShell
      title={(status === 'ready' && titleOf(spec)) || title}
      headerTrailing={headerTrailing}
      banner={banner}
      refreshing={refreshing}
      onRefresh={onRefresh}
      overlay={overlay}
      safeArea={safeArea}
    >
      {status === 'loading' ? (
        <View className="gap-4" accessibilityLabel={title} aria-busy>
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </View>
      ) : status === 'error' ? (
        <EmptyState
          icon="alert-triangle"
          title={errorTitle}
          body={errorBody}
          actionLabel={retryLabel}
          onAction={onRetry}
        />
      ) : (
        <CatalogProvider dispatch={dispatch} apiBaseUrl={apiBaseUrl}>
          <SpecView spec={spec} strict={strict} />
        </CatalogProvider>
      )}
    </ScreenShell>
  );
}
