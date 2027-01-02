import type { z } from 'zod';

import type { Node, ViewSpec } from './generated/catalog-types';
import { preflight } from './limits';
import { componentInfo, propsSchemaFor, viewSpecSchema } from './schema';

export type SpecIssue = { path: string; message: string };
export type SpecResult = { ok: true; spec: ViewSpec } | { ok: false; issues: SpecIssue[] };

export function formatZodIssues(error: z.ZodError, prefix: string): SpecIssue[] {
  return error.issues.map((issue) => ({
    path: [prefix, ...issue.path.map(String)].filter(Boolean).join('.'),
    message: issue.message,
  }));
}

/** Limits first, then the envelope schema. Never throws. */
export function parseEnvelope(input: unknown): SpecResult {
  const limitIssues = preflight(input);
  if (limitIssues.length) return { ok: false, issues: limitIssues };
  try {
    const envelope = viewSpecSchema.safeParse(input);
    return envelope.success
      ? { ok: true, spec: envelope.data as ViewSpec }
      : { ok: false, issues: formatZodIssues(envelope.error, '') };
  } catch (error) {
    return { ok: false, issues: [{ path: '', message: `could not be checked: ${String(error)}` }] };
  }
}

/** Problems with one node's own props and children (not its descendants). */
export function nodeIssues(node: Node, path: string): SpecIssue[] {
  const v = node.v ?? 1;
  const info = componentInfo(node.type, v);
  if (!info) return []; // Unknown components render their fallback; that is not an error.
  const issues: SpecIssue[] = [];
  const parsed = propsSchemaFor(node.type, v)!.safeParse(node.props ?? {});
  if (!parsed.success) issues.push(...formatZodIssues(parsed.error, `${path}.props`));
  if (info.children === 'none' && node.children?.length) {
    issues.push({ path: `${path}.children`, message: `${node.type} takes no children` });
  }
  return issues;
}

/**
 * Checks a whole spec the way the backend will before storing or sending it:
 * limits, envelope, unique ids, then every known component's props.
 */
export function validateSpec(input: unknown): SpecResult {
  const envelope = parseEnvelope(input);
  if (!envelope.ok) return envelope;

  const issues: SpecIssue[] = [];
  const seen = new Map<string, string>();
  const walk = (node: Node, path: string) => {
    const first = seen.get(node.id);
    if (first)
      issues.push({ path: `${path}.id`, message: `id "${node.id}" is already used at ${first}` });
    else seen.set(node.id, path);
    issues.push(...nodeIssues(node, path));
    node.children?.forEach((child, i) => walk(child, `${path}.children[${i}]`));
  };
  walk(envelope.spec.root, 'root');
  return issues.length ? { ok: false, issues } : envelope;
}
