import { execFileSync } from 'child_process';
import { join } from 'path';

import Ajv2020 from 'ajv/dist/2020';

import { ICON_NAMES } from '@/components/ui/icon-names';

import bundle from './generated/catalog-schema.json';
import examples from './generated/catalog-examples.json';
import type { Node } from './generated/catalog-types';
import { resolveImageUri } from './catalog-context';
import { LIMITS } from './limits';
import { REGISTRY } from './registry';
import { knownComponents } from './schema';
import { validateSpec } from './validate';

const { 'x-components': components, ...jsonSchema } = bundle;

// An independent validator (the Go backend will use its own), to catch any
// place where Zod's JSON Schema conversion reads the contract differently.
const ajv = new Ajv2020({ strict: false, allErrors: true });
ajv.addSchema(jsonSchema, 'catalog');
const ajvEnvelope = ajv.getSchema('catalog')!;
function ajvValid(spec: unknown): boolean {
  if (!ajvEnvelope(spec)) return false;
  const known = new Set(
    (components as { type: string; v: number }[]).map((c) => `${c.type}@${c.v}`),
  );
  const walk = (node: Node): boolean => {
    const key = `${node.type}@${node.v ?? 1}`;
    if (known.has(key)) {
      const props = ajv.getSchema(`catalog#/$defs/props.${node.type}.v${node.v ?? 1}`)!;
      if (!props(node.props ?? {})) return false;
    }
    return (node.children ?? []).every(walk);
  };
  return walk((spec as { root: Node }).root);
}

describe('generated catalog files', () => {
  it('are fresh (run `pnpm gen:catalog` after editing schema/)', () => {
    expect(() =>
      execFileSync('node', [join(__dirname, '..', '..', 'scripts', 'gen-catalog.mjs'), '--check'], {
        stdio: 'pipe',
      }),
    ).not.toThrow();
  });
});

describe('example specs', () => {
  it.each(Object.entries(examples.valid))('%s is valid', (_name, spec) => {
    const result = validateSpec(spec);
    expect(result.ok ? [] : result.issues).toEqual([]);
    expect(ajvValid(spec)).toBe(true);
  });

  it.each(Object.entries(examples.invalid))('%s is rejected', (name, spec) => {
    expect(validateSpec(spec).ok).toBe(false);
    // Size limits and id uniqueness are checked in code, not by JSON Schema.
    if (!['too-deep', 'duplicate-ids'].includes(name)) expect(ajvValid(spec)).toBe(false);
  });
});

describe('limits', () => {
  const text = (id: string): Node => ({ id, type: 'Text', props: { text: id } });
  const spec = (root: Node) => ({
    spec: 'uros.view/1',
    screen: 'test',
    generated_at: '2026-12-28T09:00:00Z',
    root,
  });

  it(`accepts exactly ${LIMITS.maxDepth} levels and rejects one more`, () => {
    const nest = (levels: number): Node =>
      levels === 1
        ? text('leaf')
        : { id: `n${levels}`, type: 'Stack', children: [nest(levels - 1)] };
    expect(validateSpec(spec(nest(LIMITS.maxDepth))).ok).toBe(true);
    expect(validateSpec(spec(nest(LIMITS.maxDepth + 1))).ok).toBe(false);
  });

  it(`rejects more than ${LIMITS.maxNodes} nodes`, () => {
    const wide = (n: number): Node => ({
      id: 'root',
      type: 'Stack',
      children: Array.from({ length: n }, (_, i) => text(`t${i}`)),
    });
    expect(validateSpec(spec(wide(LIMITS.maxNodes - 1))).ok).toBe(true);
    expect(validateSpec(spec(wide(LIMITS.maxNodes))).ok).toBe(false);
  });
});

describe('catalog and app stay in step', () => {
  it('has a renderer for every schema component and a schema for every renderer', () => {
    const fromSchema = knownComponents()
      .map((c) => `${c.type}@${c.v}`)
      .sort();
    expect(Object.keys(REGISTRY).sort()).toEqual(fromSchema);
  });

  it('allows the same icons as the Icon atom', () => {
    expect([...bundle.$defs.icon.enum].sort()).toEqual([...ICON_NAMES].sort());
  });
});

describe('hostile specs', () => {
  const envelope = (root: unknown) => ({
    spec: 'uros.view/1',
    screen: 'test',
    generated_at: '2026-12-28T09:00:00Z',
    root,
  });

  it('rejects a 5000-deep node chain without overflowing the stack', () => {
    let node: unknown = { id: 'leaf', type: 'Text', props: { text: 'x' } };
    for (let i = 0; i < 5000; i++) node = { id: `n${i}`, type: 'Stack', children: [node] };
    expect(validateSpec(envelope(node)).ok).toBe(false);
  });

  it('rejects deeply nested props and action bodies', () => {
    let body: unknown = {};
    for (let i = 0; i < 5000; i++) body = { a: body };
    const root = {
      id: 'b',
      type: 'Button',
      props: { label: 'x' },
      action: { type: 'api', method: 'POST', path: '/v1/x', body },
    };
    expect(validateSpec(envelope(root)).ok).toBe(false);
  });

  it('rejects huge text', () => {
    const root = { id: 't', type: 'Text', props: { text: 'x'.repeat(LIMITS.maxTextChars + 1) } };
    expect(validateSpec(envelope(root)).ok).toBe(false);
  });

  it.each(['//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)'])(
    'rejects navigate to %s',
    (to) => {
      const root = {
        id: 'b',
        type: 'Button',
        props: { label: 'x' },
        action: { type: 'navigate', to },
      };
      expect(validateSpec(envelope(root)).ok).toBe(false);
    },
  );

  it('accepts in-app routes', () => {
    for (const to of ['/', '/finance', '/finance/transactions/01J?tab=all']) {
      const root = {
        id: 'b',
        type: 'Button',
        props: { label: 'x' },
        action: { type: 'navigate', to },
      };
      expect(validateSpec(envelope(root)).ok).toBe(true);
    }
  });
});

describe('resolveImageUri', () => {
  it('loads /v1/files only with an API base URL', () => {
    expect(resolveImageUri('/v1/files/a/b.jpg')).toBeUndefined();
    expect(resolveImageUri('/v1/files/a/b.jpg', 'https://laptop.tail.ts.net/')).toBe(
      'https://laptop.tail.ts.net/v1/files/a/b.jpg',
    );
  });

  it('blocks https hosts that are not allowed', () => {
    expect(resolveImageUri('https://evil.example/x.png')).toBeUndefined();
    expect(resolveImageUri('https://allowed@evil.example/x.png')).toBeUndefined();
  });
});
