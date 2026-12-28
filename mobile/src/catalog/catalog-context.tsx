import { createContext, useContext, useMemo, type ReactNode } from 'react';

import type { Action } from './generated/catalog-types';

export type Dispatch = (action: Action) => void;

/** Hosts a spec may load https images from, besides the backend's own /v1/files. */
export const ALLOWED_IMAGE_HOSTS: readonly string[] = [];

/**
 * Image policy. Uris are already pattern-checked by the schema (no '..',
 * https only). /v1/files loads only when the screen gives the API base URL.
 */
export function resolveImageUri(uri: string, apiBaseUrl?: string): string | undefined {
  if (uri.startsWith('/v1/files/'))
    return apiBaseUrl ? apiBaseUrl.replace(/\/$/, '') + uri : undefined;
  const host = /^https:\/\/([A-Za-z0-9.-]+)(?::\d+)?(?:\/|$)/.exec(uri)?.[1]?.toLowerCase();
  return host && ALLOWED_IMAGE_HOSTS.includes(host) ? uri : undefined;
}

type CatalogContextValue = {
  /** Runs a node's action. The screen decides what each action does. */
  dispatch: Dispatch;
  /** Turns a spec image uri into a loadable URL, or undefined when it may not be shown. */
  resolveImageUri: (uri: string) => string | undefined;
};

const CatalogContext = createContext<CatalogContextValue>({
  dispatch: () => {},
  resolveImageUri: (uri) => resolveImageUri(uri),
});

export function CatalogProvider({
  dispatch,
  apiBaseUrl,
  children,
}: {
  dispatch: Dispatch;
  /** The Go API origin, for /v1/files images. Without it those images show their description. */
  apiBaseUrl?: string;
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ dispatch, resolveImageUri: (uri: string) => resolveImageUri(uri, apiBaseUrl) }),
    [dispatch, apiBaseUrl],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  return useContext(CatalogContext);
}
