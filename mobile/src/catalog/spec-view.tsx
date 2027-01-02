import { Component, Fragment, useMemo, type ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui/text';

import { useCatalog } from './catalog-context';
import { NodeFallback } from './fallback';
import type { Node } from './generated/catalog-types';
import { REGISTRY } from './registry';
import { componentInfo } from './schema';
import { nodeIssues, parseEnvelope, type SpecIssue } from './validate';

export class SpecError extends Error {
  constructor(public issues: SpecIssue[]) {
    super(issues.map((i) => `${i.path || '(spec)'}: ${i.message}`).join('\n'));
    this.name = 'SpecError';
  }
}

type SpecViewProps = {
  spec: unknown;
  /**
   * Strict (default in development): a broken spec throws with the node path,
   * so mistakes surface loudly. Otherwise broken nodes show their fallback,
   * the issue is logged, and a render crash shows a message instead.
   */
  strict?: boolean;
};

/** Renders a view spec from the backend with the component catalog. */
export function SpecView({ spec, strict = __DEV__ }: SpecViewProps) {
  const envelope = useMemo(() => parseEnvelope(spec), [spec]);
  if (!envelope.ok) {
    if (strict) throw new SpecError(envelope.issues);
    console.error(new SpecError(envelope.issues));
    return <CannotShow />;
  }
  const tree = <RenderNode node={envelope.spec.root} path="root" strict={strict} />;
  return strict ? tree : <ReleaseBoundary>{tree}</ReleaseBoundary>;
}

function CannotShow() {
  return (
    <View className="p-4">
      <Text tone="secondary">This screen cannot be shown. Pull to refresh or update the app.</Text>
    </View>
  );
}

class ReleaseBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error(error);
  }
  render() {
    return this.state.failed ? <CannotShow /> : this.props.children;
  }
}

function RenderNode({ node, path, strict }: { node: Node; path: string; strict: boolean }) {
  const { dispatch, resolveImageUri } = useCatalog();
  const v = node.v ?? 1;
  const known = !!REGISTRY[`${node.type}@${v}`] && !!componentInfo(node.type, v);
  const issues = useMemo(() => (known ? nodeIssues(node, path) : []), [known, node, path]);

  if (!known)
    return <NodeFallback text={node.fallback} type={`${node.type}@${v}`} strict={strict} />;
  if (issues.length) {
    if (strict) throw new SpecError(issues);
    console.error(new SpecError(issues));
    return <NodeFallback text={node.fallback} type={`${node.type}@${v}`} strict={false} />;
  }

  const action = node.action;
  const children = node.children?.map((child, i) => (
    // Index first: ids should be unique, but a bad spec must not break React keys.
    <Fragment key={`${i}:${child.id}`}>
      <RenderNode node={child} path={`${path}.children[${i}]`} strict={strict} />
    </Fragment>
  ));
  return REGISTRY[`${node.type}@${v}`]((node.props ?? {}) as never, {
    children,
    onAction: action ? () => dispatch(action) : undefined,
    resolveImageUri,
    fallbackText: node.fallback,
  });
}
