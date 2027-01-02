# urOS — architecture

urOS is a personal OS, second brain and assistant. Its modules are Home, Finance, Planner, Learning, Calendar and You. Product scope: [`docs/project-overview-pdr.md`](docs/project-overview-pdr.md).

**Read this before writing code.** It records what was decided and *why*, so implementation doesn't drift and decisions don't get re-litigated. Where something is still open, it says so.

Last updated 28 Dec 2026.

---

## 1. System

```
iPhone / browser (urOS app) ──HTTPS over Tailscale──▶ Go backend (urosd)
                                                      ├─ view specs, REST API, validation
                                                      ├─ storage port ──▶ Obsidian vault + SQLite state.db
                                                      └─ /v1/chat/* ──▶ Python ai (chat agent, jobs, MCP)
Claude Code / Orca ──MCP──▶ Python ai
```

| Part | Folder | Owns | Why |
|---|---|---|---|
| Go backend | `backend-go/` | All data reads and writes, domain rules (money, FX, balances, streaks), view specs for fixed screens, validation of every incoming spec/card/lesson, auth, push | One place for rules. Go is a learning goal. |
| Python AI service | `ai/` | MCP server, in-app chat agent (Claude API), proactive jobs, lesson and card generation | Python is the AI ecosystem. It never owns data; it calls the Go API. Until that API exists, the MCP server reads and writes the vault directly, behind its storage interface. |
| App | `mobile/` | Rendering view specs with the component catalog, native shells (tabs, sheets, forms), local cache, app lock | One Expo codebase for iOS and web |
| Contract | `schema/` | JSON Schemas for domain types, view specs and catalog components, plus example fixtures | Go, Python and TypeScript are all checked against the same files |
| Ops | `ops/` | launchd, Tailscale, backups | Runs on the owner's always-on laptop |

Data stays on the owner's laptop. Nothing listens on the public internet: devices reach the laptop over Tailscale.

## 2. Stack

### App

| Layer | Choice | Why |
|---|---|---|
| Runtime | Expo SDK 58, React Native 0.88, React 19.3 | Read the SDK 58 docs before coding; Expo changes between SDKs |
| Platforms | iOS first, web (Expo Router's web output), Android builds | One codebase and one component library ([`docs/component-library.md`](docs/component-library.md)) |
| Language | TypeScript, `strict: true` | — |
| Styling | Uniwind (free, MIT) + Tailwind 4 | Any CSS variable (colours, radius) can change at runtime on iOS and web, which the owner's appearance settings need; RNR ships Uniwind versions of its components |
| Components | React Native Reusables (shadcn for RN), Uniwind variant, copied into the repo and rethemed | We own and edit the code; the look comes from tokens the owner can switch |
| Navigation | Expo Router | File-based; same routes on iOS and web |
| Server state | TanStack Query 5 | Caching, refetch, offline, loading states |
| Validation | Zod 4, built at runtime from the bundled `schema/` JSON Schemas (`z.fromJSONSchema`); TypeScript types generated from the same files | One contract for Go, Python and TypeScript, no hand-copied validators |
| Forms | react-hook-form + Zod resolver | Data entry uses native forms, not server-defined ones |
| Icons | lucide-react-native | Outline icons; an allow-list is shared with the schema |
| Motion, gestures | Reanimated, react-native-gesture-handler | Both run on web |
| Charts | react-native-svg + d3-scale / d3-shape | Same SVG on every platform; Skia would need a ~3 MB CanvasKit download on web |
| Long lists | FlashList 2 | The transaction list gets long |
| Preferences | react-native-mmkv | Synchronous; right for theme settings |
| Secrets | expo-secure-store (native) | Device token; web needs its own approach (§9) |
| Dates | date-fns 4 | Tree-shakeable |
| Tests | jest-expo + Testing Library for units; Maestro for critical flows later | Renderer, formatters and pure helpers are unit-tested |
| iOS toolchain | Xcode 27 (iOS 27 SDK and simulators) | Local iOS builds; the `ios` scripts set `DEVELOPER_DIR` to Xcode 27 so another installed Xcode can't be picked up |
| Builds | EAS Build | TestFlight and device installs |
| Package manager | pnpm, `node-linker=hoisted` | The isolated linker breaks Metro resolution |

Not used: Redux, Zustand or any global state library. TanStack Query plus React Context covers everything.

### Backend and AI

| Part | Choice | Why |
|---|---|---|
| Go API | Standard library `net/http` router, `yaml.v3` Node API for notes, `fsnotify`, JSON Schema validation at runtime | Learning goal; the Node API keeps note comments and key order |
| Operational state | SQLite `state.db` next to the vault (outside iCloud) | Feed cards, chat history, devices, results, push tokens are not vault notes |
| Python | uv, Python 3.13, FastMCP, Pydantic, ruamel YAML; FastAPI for chat and jobs | Rules in [`docs/code-standards.md`](docs/code-standards.md) |
| LLM | Claude API: tool use, streaming, prompt caching, structured output | Rules decide what matters; the LLM writes the words |

## 3. Repository structure

```
urOS/
├── backend-go/   ai/   schema/   ops/   docs/
├── plans/                     # plans and reports, local only (git-ignored)
└── mobile/
    ├── assets/                # fonts (HarmonyOS Sans), brand (logo, app icons, splash)
    ├── components.json        # RNR / shadcn CLI config
    ├── metro.config.js        # Uniwind wraps the Expo config (must be the outermost wrapper)
    └── src/
        ├── app/               # Expo Router routes; dev/ = component preview (dev builds only)
        ├── global.css         # Tailwind + Uniwind entry and semantic tokens; Tailwind scans from here
        ├── uniwind-types.d.ts # generated by Metro, committed so typecheck works on a fresh checkout; don't edit
        ├── components/
        │   ├── ui/            # atoms: RNR installs here
        │   ├── patterns/      # molecules: FormField, ListRow, Stat
        │   ├── blocks/        # organisms: FeedCard, charts, Quiz
        │   └── layout/        # screen templates: ScreenShell, SplitView, SheetScreen
        ├── catalog/           # view-spec validation, registry, renderer (SpecView, SpecScreen), action dispatch; generated/ from schema/
        ├── dev/               # component preview: toolbar, demos, registry (dev builds only)
        ├── theme/             # tokens + providers (LEAF: imports nothing from the app)
        ├── lib/
        │   ├── utils.ts       # cn(): RNR's doctor checks this exact path
        │   ├── theme.ts       # NAV_THEME: RNR's doctor checks this exact path
        │   └── format/        # money, number, percent, date, duration (§6)
        ├── hooks/             # cross-cutting hooks only (useBreakpoint, read by layouts)
        ├── i18n/              # EN / VI
        ├── types/             # genuinely global types
        └── features/          # home, finance, planner, learning, calendar, you, chat
```

Four paths are **pinned by tooling** and must not move: `src/global.css` (Metro config and `components.json`; its folder is where Tailwind starts scanning for classes), `src/components/ui/` (`components.json`), `src/lib/utils.ts` and `src/lib/theme.ts` (RNR doctor).

Top-level folders instead of `apps/*` + `packages/*`: the repo is polyglot. Go and Python have their own tooling; only the JS parts use pnpm. Extract a shared JS package only when a second consumer exists, never in advance.

### Features are the unit of organisation

Group by *what code is for*, not *what it is*:

```
src/features/finance/
├── api/          # TanStack Query hooks: useTransactions, useCreateTransaction
├── components/   # finance-only UI: TransactionRow, BudgetMeter (built from patterns and blocks)
├── model/        # Zod schemas, derived types, pure domain functions
├── screens/      # FinanceScreen, TransactionDetailScreen
└── index.ts      # the feature's PUBLIC surface, the only legal import path
```

The modules are independent and get built at different times. Finance has transactions and budgets; Learning has topics and lessons. There is no reason for them to share a `screens/` folder.

## 4. Dependency rule

Imports flow **downward only**:

```
app/                →  anything
  └─ features/      →  catalog/ · components/ · theme/ · lib/ · hooks/ · types/
      └─ catalog/   →  components/ · theme/ · lib/
          └─ components/ →  theme/ · lib/ · hooks/ · types/   (inside: layout → blocks → patterns → ui)
              └─ lib/ hooks/ types/ →  theme/
                  └─ theme/ →  nothing
```

The prohibitions that carry the weight:

- **A feature never imports another feature's internals.** If Home needs a balance from Finance, it imports `features/finance` (the barrel). If two features need the same thing, it isn't feature code: move it to `components/` or `lib/`.
- **`components/` never imports from `features/` or `catalog/`.** Inside it, each level imports only the levels below ([`docs/component-library.md`](docs/component-library.md) §4). If a shared component needs a feature's type, it isn't shared.

Enforced with `import/no-restricted-paths`. A rule nobody *can* break beats one everybody agrees with.

## 5. Design tokens

Three tiers, strictly one-directional. **Components reference component tokens; component tokens reference semantic tokens; only semantic tokens reference primitives. Never reach across tiers.**

| Tier | Lives in | Example |
|---|---|---|
| 1 · primitive | `src/theme/palette.ts` | `palette.pink[500]` = `#FF2D87` |
| 2 · semantic | CSS variables in `src/global.css` (`@variant light` / `@variant dark`) | `--color-brand`, `--color-surface-1`, `--color-pnl-gain`, `--radius` |
| 3 · component | Tailwind utilities from those variables, `density.ts`, `style.ts`, cva maps | `bg-brand`, `rounded-lg`, `d.card`, `buttonVariants` |

Tier 2 is **derived** from tier 1. `global.css` holds the default set (default accent and neutral) so the first frame is right; the other presets are built from `palette.ts` and applied at runtime with `Uniwind.updateCSSVariables`. A unit test checks the CSS defaults equal the default preset, so the two never drift. `lib/theme.ts` gives hex values to React Navigation, and SVG reads `useCSSVariable`, because neither styles through `className`.

RNR's shadcn names (`--color-primary`, `--color-background`, `--color-card`…) are aliases that point at urOS tokens (`var(--color-brand)`), so RNR components follow the owner's theme without edits. Values are plain hex; opacity modifiers (`bg-brand/20`) work on any colour token.

### Runtime axes

The owner changes the look at runtime (You → Appearance), like shadcn/ui themes. Rules: [`docs/component-library.md`](docs/component-library.md) §3.

| Axis | Values | Mechanism | Read via |
|---|---|---|---|
| Mode | `dark` (default) · `light` | Uniwind theme (`Uniwind.setTheme`) | `useUniwind()` |
| Accent | `pink` (default) · `violet` · `blue` · `teal` · `amber` · `zinc` | `updateCSSVariables`: the `--color-brand*` block | `useAppearance()` |
| Neutral | `zinc` (default) · `slate` · `stone` | `updateCSSVariables`: the grey scale behind surfaces and text | `useAppearance()` |
| Radius | `none` · `sm` · `md` (default) · `lg` · `full` | `updateCSSVariables`: `--radius`; `rounded-sm`…`rounded-xl` derive from it | `useAppearance()` |
| Style | `soft` (default) · `outline` | static class map + React context | `useStyle()` |
| Density | `comfortable` (default) · `compact` | static class map + React context | `useDensity()` |

All are global user settings, read via hooks and never passed as props. Runtime variable updates are stored per Uniwind theme, so every update goes to both `light` and `dark` (§6). Density doesn't add a second spacing scale: the spec's scale (4·8·12·16·20·24·32·40·48·64) maps onto Tailwind's defaults, and density only changes *which step* a component uses.

### Profit and loss colours: green up, red down

`gain` and `loss` are fixed and never follow the accent. urOS uses the standard convention (green up, red down) because that is the Vietnamese market convention, and Vietnam is the primary audience. Red-up belongs to the Chinese, Taiwanese, Japanese and Korean markets, which urOS does not target.

The token names (`--pnl-gain`, `--pnl-loss`) say what the colour *means*, not what colour it is, and components use the roles `gain`/`loss`, never `emerald` or `rose`. So adding a red-up option later would be a swap of four token values and a provider prop, with zero component changes. Don't build the switch in advance.

If a design document says otherwise, this file wins.

## 6. Invariants

These are not style preferences. Each one prevents a known class of bug.

**Money is an integer. Always.** Store minor units plus a currency code:

```ts
const amountMinor = 411806;   // $4,118.06
const currency = 'USD';       // VND is zero-decimal: the integer IS the đồng
```

Floats lose cents in ways that surface months later as an untraceable off-by-a-penny balance. Any database column is an integer type plus a currency code, never a float. The vault keeps decimals for Obsidian; the storage adapter converts. Format only at the very edge, via `lib/format/money.ts`.

**Number presentation follows one set of rules, in one place.** `−` (U+2212), not a hyphen, for negatives at rest. `·` (U+00B7) for metadata separators. `$4,118.06`, never `~$4.1k`, never rounded to flatter a win or hide a loss. `tabular-nums` on every digit. If each screen formatted its own money, one would use a hyphen and nobody would notice for months. Hence a single module for the app and, later, the widgets.

**Server state and client state are different things.** Anything from the API belongs to TanStack Query. Anything about the UI (active tab, sheet open, theme settings) is React state or context. Never fetch into `useState` and hand-roll invalidation.

**Tailwind fails silently.** An unmatched utility produces no rule and no warning. After adding a token or a custom utility, export the web build and grep before trusting it:

```bash
npx expo export -p web --output-dir /tmp/web && grep -c 'your-class' /tmp/web/_expo/static/css/*.css
```

**Classes must be complete strings in the source.** Tailwind finds classes by scanning files under `src/`; a class built at runtime (`` `bg-${tone}` ``) never exists. Map values to full class names in cva or a lookup object.

**React Native has no font inheritance.** A family set on a parent does nothing. Every `Text` variant names its family explicitly, or it silently falls back to the system font.

**Every Uniwind theme defines the same variables, and runtime updates go to every theme.** Uniwind warns in dev when a theme misses a variable. `updateCSSVariables` changes one theme only, so the appearance code always writes to both `light` and `dark`, or switching mode would drop the owner's accent.

**No `group-*` variants and no animated `className` on native.** The free Uniwind version parses `group-active:` / `group-focus:` but they have no effect on iOS, and Reanimated values go through `style`, not `className`. Style children from the parent with a context (`TextClassContext`) or the pressed state instead.

**A control must render next to what it controls.** An off-screen effect is indistinguishable from a no-op. This applies to the preview route and to real settings screens.

**Touch targets are 44pt minimum.** The `sm` button is 32 and the compact chip is 28. They keep their visual size and get `hitSlop`, which is a strong argument for them being components: a component can guarantee the `hitSlop` is never forgotten.

**An iOS widget runs in a separate process.** It is SwiftUI via `@expo/ui`; `className`, Uniwind and hooks do nothing there. Widget code may import *values* from `theme/` and nothing else.

## 7. Conventions

- **File names: kebab-case.** `list-row.tsx`, `use-transactions.ts`.
- **Barrels: one per feature, nowhere else.** `index.ts` defines a public surface. One in every folder creates import cycles and slows Metro for no benefit.
- **Components own their variants.** The cva map lives next to the component, not in a central `variants.ts`.
- **`@/` means `src/`.** Configured in `tsconfig.json`.
- **`ios/` and `android/` are generated output**, git-ignored, regenerated with `npx expo prebuild`. Committing them produces large diffs that are pure UUID churn.

### Build a vertical slice, not a layer

Don't build the whole API before any screen exists: you would design endpoints for screens you haven't designed. Don't build the whole app against mocks: you would find out the data model is wrong after everything is built.

1. Model the domain in `schema/` (accounts, transactions, categories), the one artifact every side depends on.
2. One slice all the way through: vault → Go → schema → screen.
3. Then widen.

The component library is the exception: it is pure by design, so it is built and tested against `schema/examples/` fixtures, with no backend.

## 8. Rejected, with reasons

Recorded so they aren't re-proposed without new information.

| Rejected | Instead | Reason |
|---|---|---|
| Next.js + Solito for web | Expo Router's web output | urOS is private and behind a login: no SSR or SEO to justify a second framework |
| Skia charts (victory-native) | react-native-svg + d3 | Skia on web needs a ~3 MB CanvasKit download |
| Server-defined forms, client-side expressions, custom styles in specs | Native forms; a fixed typed catalog | Keeps the catalog small, the UX designed and AI output safe to validate |
| `packages/ui`, `packages/tokens` now | Keep them in `mobile/` | Nothing else has a UI. Extract on the second consumer. |
| NativeWind 4 (Tailwind 3) | Uniwind + Tailwind 4 | Runtime variables are documented for colours only, so radius would need class maps; RNR and Expo's own examples have moved to Tailwind 4 |
| NativeWind 5 | Uniwind | Still a release candidate |
| Uniwind Pro | Free MIT version | Its extras (C++ engine, animated `className`, theme transitions) aren't needed |
| Density as a CSS variable (`--spacing`) | Class map | Density changes which spacing step a component uses, not the scale; changing `--spacing` would also move every layout gap |
| Red-up profit colours | Green up, red down only | Vietnamese market convention is green-up. Adding red-up later costs four values and no component changes (§5). |

## 9. Open

- **Navigation design:** mobile tab label visibility, active state style, quick-add placement, web nav layout (side nav vs top bar). This blocks the tab bar and side nav; everything else can proceed.
- **Web sign-in and lock.** Device pairing and Face ID cover the phone. The browser needs its own way to hold the device token (no secure store on web) and to lock.
- **Onboarding scope.**
- **HarmonyOS Sans licence review** before any public release.
