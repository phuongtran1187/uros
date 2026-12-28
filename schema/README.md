# schema

The contract between the backend (Go, Python, AI) and the app: JSON Schemas (draft 2020-12) for view specs and the component catalog, plus example specs. Rules: [`../docs/component-library.md`](../docs/component-library.md) §6.

| Folder | What |
|---|---|
| `view/view-spec.schema.json` | The envelope (`spec`, `screen`, `generated_at`, `refresh`, `root`), nodes and actions |
| `view/values.schema.json` | Typed values (money, number, percent, date, duration), tones, the icon allow-list, text limits |
| `components/<Name>.v<N>.schema.json` | Props of one catalog component version. `x-children` says whether it takes child nodes (`none` or `any`) |
| `examples/*.json` | Valid specs. Every one must validate and render |
| `examples/invalid/*.json` | Specs that must be rejected |

A node is `{ id, type, v?, props?, children?, action?, fallback? }`. The envelope schema checks the tree and actions; each node's `props` are checked against its component's schema.

Specs can come from an AI, so they are untrusted input:

- **Limits run first, on the raw JSON**, before any schema parsing: node depth 8, 300 nodes, JSON nesting 32, 20,000 values, 200,000 characters of text. JSON Schema can't count, so these live in code (`mobile/src/catalog/limits.ts`; the Go backend applies the same numbers).
- **Ids are unique across the screen.** Also checked in code.
- **`navigate.to` is an in-app route only**: it starts with `/` and a path character, so no scheme, `//host` or `/\host`.
- **Images** come from the backend's `/v1/files/…` (no `..` segments) or `https://`; the app loads https only from an allow-list of hosts, and shows the `alt` text otherwise.
- Open objects (`props`, `api.body`, `open_form.defaults`, `chat.context`) are capped at 50 keys.
- Patterns avoid lookahead so Go's RE2 reads them the same way.

**Versions.** Each component has its own major version (`Name.v1`, `v2`…); the app sends the catalog version it knows (`X-UROS-Catalog`) and the backend only builds nodes it can render, or adds a `fallback`. The envelope `spec: "uros.view/1"` changes only for breaking envelope changes.

## Changing the contract

1. Edit the schema files. Additive prop changes keep the version; renames and removals add a new `Name.v<N+1>.schema.json` and keep the old one while apps still use it.
2. Run `pnpm gen:catalog` in `mobile/`. It bundles everything into `mobile/src/catalog/generated/` (one JSON Schema, TypeScript types, the examples). The app builds its Zod validators from that bundle at runtime.
3. A new component also needs a renderer in `mobile/src/catalog/registry.tsx`. A test fails while the schemas and the registry disagree, and when the generated files are stale.
