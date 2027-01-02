// Builds the app's copy of the view-spec contract from ../schema:
//   src/catalog/generated/catalog-schema.json   one bundled JSON Schema (all $defs flattened)
//   src/catalog/generated/catalog-types.ts      TypeScript types generated from it
//   src/catalog/generated/catalog-examples.json the example specs, valid and invalid
// Run `node scripts/gen-catalog.mjs` after editing ../schema; `--check` fails when the output is stale.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { compile } from 'json-schema-to-typescript';

const here = dirname(fileURLToPath(import.meta.url));
const schemaDir = join(here, '..', '..', 'schema');
const outDir = join(here, '..', 'src', 'catalog', 'generated');

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const jsonFiles = (dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();

/** "../view/values.schema.json#/$defs/money" and "#/$defs/money" both become "#/$defs/money". */
function rewriteRefs(value) {
  if (Array.isArray(value)) return value.map(rewriteRefs);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) =>
        key === '$ref' ? [key, v.replace(/^[^#]*#/, '#')] : [key, rewriteRefs(v)]
      )
    );
  }
  return value;
}

function strip(schema) {
  const { $schema, $id, $defs, 'x-children': _children, ...rest } = schema;
  return rewriteRefs(rest);
}

export function buildBundle() {
  const defs = {};
  const add = (name, schema, from) => {
    if (defs[name]) throw new Error(`Duplicate $defs name "${name}" (in ${from})`);
    defs[name] = schema;
  };

  for (const file of jsonFiles(join(schemaDir, 'view'))) {
    const doc = readJson(join(schemaDir, 'view', file));
    for (const [name, def] of Object.entries(doc.$defs ?? {})) add(name, rewriteRefs(def), file);
    if (doc.type) add('viewSpec', strip(doc), file);
  }

  const components = [];
  for (const file of jsonFiles(join(schemaDir, 'components'))) {
    const match = /^([A-Z][A-Za-z0-9]*)\.v(\d+)\.schema\.json$/.exec(file);
    if (!match) throw new Error(`Component schema names look like Name.v1.schema.json, got ${file}`);
    const [, type, v] = match;
    const doc = readJson(join(schemaDir, 'components', file));
    add(`props.${type}.v${v}`, strip(doc), file);
    components.push({ type, v: Number(v), children: doc['x-children'] ?? 'none' });
  }

  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'UrosCatalog',
    description: 'Generated from schema/ by mobile/scripts/gen-catalog.mjs. Do not edit.',
    $ref: '#/$defs/viewSpec',
    'x-components': components,
    $defs: defs,
  };
}

export function buildExamples() {
  const read = (dir) =>
    Object.fromEntries(
      jsonFiles(dir).map((f) => [basename(f, '.json'), readJson(join(dir, f))])
    );
  return {
    valid: read(join(schemaDir, 'examples')),
    invalid: read(join(schemaDir, 'examples', 'invalid')),
  };
}

export async function buildTypes(bundle) {
  const { 'x-components': _components, ...schema } = bundle;
  return compile(schema, 'UrosCatalog', {
    bannerComment: '/* Generated from schema/ by mobile/scripts/gen-catalog.mjs. Do not edit. */',
    unreachableDefinitions: true,
    ignoreMinAndMaxItems: true,
    style: { singleQuote: true, printWidth: 100 },
  });
}

const json = (value) => JSON.stringify(value, null, 2) + '\n';

async function main() {
  const bundle = buildBundle();
  const outputs = {
    'catalog-schema.json': json(bundle),
    'catalog-examples.json': json(buildExamples()),
    'catalog-types.ts': await buildTypes(bundle),
  };
  const check = process.argv.includes('--check');
  let stale = false;
  for (const [file, content] of Object.entries(outputs)) {
    const path = join(outDir, file);
    let current = '';
    try {
      current = readFileSync(path, 'utf8');
    } catch {}
    if (current === content) continue;
    if (check) {
      console.error(`stale: ${path}`);
      stale = true;
    } else {
      writeFileSync(path, content);
      console.log(`wrote ${path}`);
    }
  }
  if (stale) {
    console.error('Run `pnpm gen:catalog` and commit the result.');
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
