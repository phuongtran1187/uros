/**
 * Records the golden files from the reference server (personal-os-mcp).
 *
 * For each scenarios/<name>.json it runs the steps on a fresh scaffolded vault with a fixed
 * clock and FX stub, then writes golden/<name>/results.json and a byte copy of the vault in
 * golden/<name>/vault/. It also writes golden/manifest.json (every tool's name, schema and annotations).
 *
 * Run:  PERSONAL_OS_MCP_DIR=<checkout> ai/tests/parity/record.sh   (on purpose only; never edit goldens by hand)
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ref = process.env.PERSONAL_OS_MCP_DIR;
if (!ref) {
  console.error("set PERSONAL_OS_MCP_DIR to the personal-os-mcp checkout");
  process.exit(1);
}
const sdk = path.join(ref, "node_modules/@modelcontextprotocol/sdk/dist/esm");
const load = (p: string) => import(pathToFileURL(p).href);

const { McpServer } = await load(path.join(sdk, "server/mcp.js"));
const { Client } = await load(path.join(sdk, "client/index.js"));
const { InMemoryTransport } = await load(path.join(sdk, "inMemory.js"));
const { initVault } = await load(path.join(ref, "src/scaffold/init-vault.ts"));
const { Vault } = await load(path.join(ref, "src/vault/store.ts"));
const register = [
  (await load(path.join(ref, "src/tools/finance.ts"))).registerFinanceTools,
  (await load(path.join(ref, "src/tools/habits.ts"))).registerHabitTools,
  (await load(path.join(ref, "src/tools/projects.ts"))).registerProjectTools,
  (await load(path.join(ref, "src/tools/overview.ts"))).registerOverviewTools,
];

type Step =
  | { tool: string; args?: Record<string, unknown>; id?: string } // "$pho.path" in args = `path` of step id "pho"
  | { write: string; text: string } // a note made by hand (phone, Obsidian)
  | { now: string }; // move the clock, local time "YYYY-MM-DDTHH:mm:ss"

const DEFAULT_NOW = "2026-11-29T14:32:05";
const REF = /^\$([\w-]+)\.(\w+)$/;

/** Args with "$<id>.<key>" strings replaced by that key of an earlier step's result. */
function resolve(args: Record<string, unknown>, byId: Map<string, Record<string, unknown>>) {
  return Object.fromEntries(
    Object.entries(args).map(([k, v]) => {
      const m = typeof v === "string" ? REF.exec(v) : null;
      return [k, m ? byId.get(m[1]!)?.[m[2]!] : v];
    }),
  );
}

async function connect(root: string, clock: { now: string }) {
  const ctx = {
    vault: new Vault(root),
    now: () => new Date(clock.now),
    rateToVnd: async (cur: string, date: string) => ({ rate: cur === "USD" ? 25_000 : 1, source: `stub ${date}` }),
  };
  const server = new McpServer({ name: "personal-os", version: "0.1.0" });
  for (const r of register) r(server, ctx);
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "recorder", version: "0" });
  await Promise.all([server.connect(a), client.connect(b)]);
  return client;
}

async function copyTree(src: string, dst: string) {
  await fs.rm(dst, { recursive: true, force: true });
  await fs.cp(src, dst, { recursive: true });
}

const golden = path.join(here, "golden");
await fs.mkdir(golden, { recursive: true });

// manifest: one client on an empty vault is enough
{
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "parity-"));
  await initVault(root);
  const { tools } = await (await connect(root, { now: DEFAULT_NOW })).listTools();
  const manifest = tools.map((t: Record<string, unknown>) => ({
    name: t.name,
    description: t.description,
    inputSchema: t.inputSchema,
    annotations: t.annotations ?? {},
  }));
  await fs.writeFile(path.join(golden, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  await fs.rm(root, { recursive: true, force: true });
}

const files = (await fs.readdir(path.join(here, "scenarios"))).filter((f) => f.endsWith(".json")).sort();
for (const file of files) {
  const name = file.replace(/\.json$/, "");
  const scenario = JSON.parse(await fs.readFile(path.join(here, "scenarios", file), "utf8")) as { steps: Step[] };
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "parity-"));
  await initVault(root);
  const clock = { now: DEFAULT_NOW };
  const client = await connect(root, clock);

  const results: unknown[] = [];
  const byId = new Map<string, Record<string, unknown>>();
  for (const [i, step] of scenario.steps.entries()) {
    if ("now" in step) clock.now = step.now;
    else if ("write" in step) {
      await fs.mkdir(path.dirname(path.join(root, step.write)), { recursive: true });
      await fs.writeFile(path.join(root, step.write), step.text);
    } else {
      const r = await client.callTool({ name: step.tool, arguments: resolve(step.args ?? {}, byId) });
      const text = (r.content as Array<{ text: string }>)[0]!.text;
      const error = r.isError === true;
      const result = error ? text : JSON.parse(text);
      if (!error && step.id) byId.set(step.id, result);
      results.push({ step: i, tool: step.tool, error, result });
    }
  }
  const out = path.join(golden, name);
  await fs.mkdir(out, { recursive: true });
  await fs.writeFile(path.join(out, "results.json"), JSON.stringify(results, null, 2) + "\n");
  await copyTree(root, path.join(out, "vault"));
  await fs.rm(root, { recursive: true, force: true });
  console.log(`${name}: ${results.length} calls, ${results.filter((r) => (r as { error: boolean }).error).length} errors`);
}
