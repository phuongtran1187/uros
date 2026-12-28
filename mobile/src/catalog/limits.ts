/**
 * Hard limits for untrusted specs (including AI-made ones). They run on the
 * raw JSON before any schema parsing, so a hostile spec can't exhaust the
 * stack or memory of the validators.
 */
export const LIMITS = {
  /** Node tree depth, counting the root as 1. */
  maxDepth: 8,
  maxNodes: 300,
  /** Nesting of any JSON value (props, action bodies…). */
  maxJsonDepth: 32,
  /** Every value in the document: objects, arrays, strings, numbers… */
  maxValues: 20_000,
  /** Characters across all strings. */
  maxTextChars: 200_000,
} as const;

export type LimitIssue = { path: string; message: string };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Iterative checks on unvalidated input. Stops at the first breach. */
export function preflight(input: unknown): LimitIssue[] {
  // 1. The whole document: depth, value count, text size.
  let values = 0;
  let chars = 0;
  const stack: { value: unknown; depth: number }[] = [{ value: input, depth: 1 }];
  while (stack.length) {
    const { value, depth } = stack.pop()!;
    if (++values > LIMITS.maxValues)
      return [{ path: '', message: `more than ${LIMITS.maxValues} values` }];
    if (depth > LIMITS.maxJsonDepth)
      return [{ path: '', message: `nested deeper than ${LIMITS.maxJsonDepth}` }];
    if (typeof value === 'string') {
      chars += value.length;
      if (chars > LIMITS.maxTextChars)
        return [{ path: '', message: `more than ${LIMITS.maxTextChars} characters` }];
    } else if (Array.isArray(value)) {
      for (const item of value) stack.push({ value: item, depth: depth + 1 });
    } else if (isObject(value)) {
      for (const item of Object.values(value)) stack.push({ value: item, depth: depth + 1 });
    }
  }

  // 2. The node tree: depth and node count.
  if (!isObject(input) || !isObject(input.root)) return [];
  let nodes = 0;
  const tree: { node: Record<string, unknown>; depth: number; path: string }[] = [
    { node: input.root, depth: 1, path: 'root' },
  ];
  while (tree.length) {
    const { node, depth, path } = tree.pop()!;
    if (++nodes > LIMITS.maxNodes) return [{ path, message: `more than ${LIMITS.maxNodes} nodes` }];
    if (depth > LIMITS.maxDepth)
      return [{ path, message: `deeper than ${LIMITS.maxDepth} levels` }];
    if (Array.isArray(node.children)) {
      node.children.forEach((child, i) => {
        if (isObject(child))
          tree.push({ node: child, depth: depth + 1, path: `${path}.children[${i}]` });
      });
    }
  }
  return [];
}
