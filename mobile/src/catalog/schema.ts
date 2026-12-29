import { z } from 'zod';

import bundle from './generated/catalog-schema.json';

/** How a catalog component takes child nodes. */
export type ChildrenRule = 'none' | 'any';

type ComponentInfo = { type: string; v: number; children: ChildrenRule };

const COMPONENTS = new Map<string, ComponentInfo>(
  (bundle['x-components'] as ComponentInfo[]).map((c) => [key(c.type, c.v), c]),
);

function key(type: string, v: number) {
  return `${type}@${v}`;
}

const { 'x-components': _components, ...jsonSchema } = bundle;

/** The view-spec envelope: spec, screen, root node tree and actions. */
export const viewSpecSchema = z.fromJSONSchema(
  jsonSchema as unknown as Parameters<typeof z.fromJSONSchema>[0],
);

const propsSchemas = new Map<string, z.ZodType>();

/** The props schema for a catalog component, or undefined when the app doesn't know it. */
export function propsSchemaFor(type: string, v: number): z.ZodType | undefined {
  const k = key(type, v);
  if (!COMPONENTS.has(k)) return undefined;
  let schema = propsSchemas.get(k);
  if (!schema) {
    schema = z.fromJSONSchema({
      $defs: bundle.$defs,
      $ref: `#/$defs/props.${type}.v${v}`,
    } as unknown as Parameters<typeof z.fromJSONSchema>[0]);
    propsSchemas.set(k, schema);
  }
  return schema;
}

export function componentInfo(type: string, v: number): ComponentInfo | undefined {
  return COMPONENTS.get(key(type, v));
}

export function knownComponents(): ComponentInfo[] {
  return [...COMPONENTS.values()];
}
