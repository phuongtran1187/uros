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
| Runtime | Expo SDK 57, React Native 0.86, React 19.2 | Read the SDK 57 docs before coding; Expo changes between SDKs |
| Platforms | iOS first, web (Expo Router's web output), Android builds | One codebase and one component library ([`docs/component-library.md`](docs/component-library.md)) |
| Language | TypeScript, `strict: true` | — |
| Styling | NativeWind 4.2 + Tailwind 3.4 | Tailwind 4 needs NativeWind 5, still pre-release |
| Components | React Native Reusables (shadcn for RN), copied into the repo and rethemed | We own and edit the code; the look comes from tokens the owner can switch |
| Navigation | Expo Router | File-based; same routes on iOS and web |
| Server state | TanStack Query 5 | Caching, refetch, offline, loading states |
| Validation | Zod 4, generated from `schema/` | Same contract as Go and Python |
| Forms | react-hook-form + Zod resolver | Data entry uses native forms, not server-defined ones |
| Icons | lucide-react-native | Outline icons; an allow-list is shared with the schema |
| Motion, gestures | Reanimated, react-native-gesture-handler | Both run on web |
| Charts | react-native-svg + d3-scale / d3-shape | Same SVG on every platform; Skia would need a ~3 MB CanvasKit download on web |
| Long lists | FlashList 2 | The transaction list gets long |
| Preferences | react-native-mmkv | Synchronous; right for theme settings |
| Secrets | expo-secure-store (native) | Device token; web needs its own approach (§9) |
| Dates | date-fns 4 | Tree-shakeable |
| Tests | jest-expo + Testing Library for units; Maestro for critical flows later | Renderer, formatters and pure helpers are unit-tested |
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
    ├── app/                   # Expo Router routes; dev/ = component preview (dev builds only)
    ├── assets/                # fonts (HarmonyOS Sans), brand (logo, app icons, splash)
    ├── global.css             # MUST stay at the app root: metro.config.js references it
    ├── components.json        # RNR / shadcn CLI config
    └── src/
        ├── components/
        │   ├── ui/            # atoms: RNR installs here
        │   ├── patterns/      # molecules: FormField, ListRow, Stat
        │   ├── blocks/        # organisms: FeedCard, charts, Quiz
        │   └── layout/        # screen templates: ScreenShell, SplitView, SpecScreen
        ├── catalog/           # view-spec registry, renderer, action dispatch, generated Zod
        ├── theme/             # tokens + providers (LEAF: imports nothing from the app)
        ├── lib/
        │   ├── utils.ts       # cn(): RNR's doctor checks this exact path
        │   ├── theme.ts       # NAV_THEME: RNR's doctor checks this exact path
        │   └── format/        # money, number, percent, date, duration (§6)
        ├── hooks/             # cross-cutting hooks only
        ├── i18n/              # EN / VI
        ├── types/             # genuinely global types
        └── features/          # home, finance, planner, learning, calendar, you, chat
```

Four paths are **pinned by tooling** and must not move: `global.css` (Metro config), `src/components/ui/` (`components.json`), `src/lib/utils.ts` and `src/lib/theme.ts` (RNR doctor).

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
| 2 · semantic | `src/theme/tokens.ts` → CSS vars | `--brand`, `--surface-1`, `--pnl-gain` |
| 3 · component | `tailwind.config.js`, `density.ts`, `style.ts`, cva maps | `bg-brand`, `d.card`, `buttonVariants` |

Tier 2 is **derived** from tier 1, never retyped. Two consumers read tier 2: the theme provider wraps it in `vars()` for the NativeWind tree, and `lib/theme.ts` converts it to hex for React Navigation and SVG fills, which can't read CSS variables.

Semantic values are stored as **space-separated RGB channels** (`255 45 135`), not hex, because Tailwind's `rgb(var(--x) / <alpha-value>)` mapping needs that form for opacity modifiers.

### Runtime axes

The owner changes the look at runtime (You → Appearance), like shadcn/ui themes. Rules: [`docs/component-library.md`](docs/component-library.md) §3.

| Axis | Values | Mechanism | Read via |
|---|---|---|---|
| Mode | `dark` (default) · `light` | `vars()` on the provider View | `useTheme()` |
| Accent | `pink` (default) · `violet` · `blue` · `teal` · `amber` · `zinc` | `vars()`: the `--brand*` block | `useTheme()` |
| Neutral | `zinc` (default) · `slate` · `stone` | `vars()`: the grey scale behind surfaces and text | `useTheme()` |
| Radius | `none` · `sm` · `md` (default) · `lg` · `full` | static class map + React context | `useStyle()` |
| Style | `soft` (default) · `outline` | static class map + React context | `useStyle()` |
| Density | `comfortable` (default) · `compact` | static class map + React context | `useDensity()` |

All are global user settings, read via hooks and never passed as props. Each mode × accent × neutral is one complete `vars()` object (§6). Density doesn't add a second spacing scale: the spec's scale (4·8·12·16·20·24·32·40·48·64) maps onto Tailwind's defaults, and density only changes *which step* a component uses.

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

**Tailwind fails silently.** An unmatched utility produces no rule and no warning. After adding any custom theme key, compile and grep before trusting it:

```bash
npx tailwindcss -i global.css -o /tmp/out.css && grep -c '\.your-class' /tmp/out.css
```

Known traps: opacity modifiers must exist in `theme.opacity` (`bg-brand/12` generates nothing with the default scale), and the same key in two theme sections collides (`border-hairline` in both `borderWidth` and `colors`).

**React Native has no font inheritance.** A family set on a parent does nothing. Every `Text` variant names its family explicitly, or it silently falls back to the system font.

**`vars()` takes one complete bare object.** Never a conditional array: `style={[cond && vars(...), ...]}` leaves falsy holes NativeWind does not resolve. Each theme combination is a full variable set, not a diff.

**A control must render next to what it controls.** An off-screen effect is indistinguishable from a no-op. This applies to the preview route and to real settings screens.

**Touch targets are 44pt minimum.** The `sm` button is 32 and the compact chip is 28. They keep their visual size and get `hitSlop`, which is a strong argument for them being components: a component can guarantee the `hitSlop` is never forgotten.

**An iOS widget runs in a separate process.** It is SwiftUI via `@expo/ui`; `className`, NativeWind and hooks do nothing there. Widget code may import *values* from `theme/` and nothing else.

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
| NativeWind 5 / Tailwind 4 | NativeWind 4 + Tailwind 3.4 | v5 is still a preview |
| CSS variables for spacing and radius | Static class maps (density, style) | NativeWind documents `vars()` for colours only; the native-variable hook is marked unstable |
| tailwind-merge v3 | v2 | v3 targets Tailwind 4 |
| Red-up profit colours | Green up, red down only | Vietnamese market convention is green-up. Adding red-up later costs four values and no component changes (§5). |

## 9. Open

- **Navigation design:** mobile tab label visibility, active state style, quick-add placement, web nav layout (side nav vs top bar). This blocks the tab bar and side nav; everything else can proceed.
- **Web sign-in and lock.** Device pairing and Face ID cover the phone. The browser needs its own way to hold the device token (no secure store on web) and to lock.
- **Onboarding scope.**
- **HarmonyOS Sans licence review** before any public release.
