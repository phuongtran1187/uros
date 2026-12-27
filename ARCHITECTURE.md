# urOs — architecture

A personal operating system for life management. Finance first; Work, Learning and Profile follow.

**Read this before writing code.** It records what was decided and *why*, so implementation doesn't drift and decisions don't get re-litigated. Where something is still open it says so.

Last updated 18 Aug 2026.

> **12 Dec 2026:** carried over from `urOS-expo-legacy`. The mobile decisions (§1 mobile, §3–§6) still apply. The backend (§1), repo structure (§2) and rejected list (§7) are superseded by `plans/20261212-uros-overall-scope/` (Go + Python, vault first, new repo layout) and will be rewritten in phase 1.

---

## 1. Stack

### Mobile — decided and in place

| Layer | Choice | Why |
|---|---|---|
| Runtime | Expo SDK 57, React Native 0.86, React 19.2 | — |
| Platforms | iOS first, web (Expo Router's web output), Android builds | one codebase and one component library; see [`docs/component-library.md`](docs/component-library.md) |
| Language | TypeScript, `strict: true` | — |
| Styling | NativeWind 4.2 + Tailwind 3.4 | Tailwind 4 needs NativeWind 5, still pre-release |
| Components | React Native Reusables, rethemed | shadcn-for-RN; copied into the repo, not a dependency. Levels, rules and catalog: [`docs/component-library.md`](docs/component-library.md) |
| Package manager | pnpm, `node-linker=hoisted` | isolated linker breaks Metro resolution |

### Mobile — decided, not yet installed

| Layer | Choice | Why |
|---|---|---|
| Navigation | **Expo Router 57** | Expo's default for new apps; file-based, so a route is a file |
| Server state | **TanStack Query 5** | caching, refetch, offline, loading states |
| Validation | **Zod 4** | shared between forms and the API contract |
| Forms | **react-hook-form** + Zod resolver | standard pairing |
| Icons | **lucide-react-native** | the design system mandates Lucide-style outline icons |
| Long lists | **FlashList 2** | the transaction list will get long |
| Preferences | **react-native-mmkv** | synchronous; right for theme and density |
| Secrets | **expo-secure-store** | auth tokens |
| Dates | **date-fns 4** | tree-shakeable |
| Charts | **react-native-svg** + **d3-scale** / **d3-shape** | same SVG on iOS, Android and web; Skia (victory-native) needs a ~3 MB CanvasKit download on web |
| Builds | **EAS Build** | TestFlight and device installs |

Deliberately **not** used: Redux, Zustand, or any global state library — TanStack Query plus React Context covers everything. No test framework yet; Maestro for critical flows once the app ships.

### Backend — decided, not yet started

| Layer | Choice | Why |
|---|---|---|
| Framework | **NestJS 11** | chosen as a learning goal |
| Database | **PostgreSQL 17**, Docker Compose locally | chosen as a learning goal |
| ORM | **Drizzle** | SQL-shaped: queries map 1:1 onto emitted SQL and migrations are readable `.sql`. Teaches Postgres rather than hiding it. Fallback: TypeORM 1.0, which has an official Nest recipe. |
| Validation | **nestjs-zod** | one Zod schema gives validation *and* OpenAPI docs |
| Auth | **@nestjs/passport** + JWT, **argon2** hashing | access + refresh tokens |

---

## 2. Repository structure

### Today — single Expo app

```
urOS/
├── App.tsx                  # entry; replaced by src/app/_layout.tsx when Expo Router lands
├── global.css               # MUST stay at root — metro.config.js references './global.css'
├── app.json  babel.config.js  metro.config.js  tailwind.config.js  tsconfig.json
├── components.json          # RNR/shadcn CLI config
├── assets/
│   ├── fonts/               # HarmonyOS Sans Regular + Medium only
│   └── images/
├── ios/                     # generated; see §6
├── widgets/                 # iOS widget extension — SEPARATE PROCESS, SwiftUI via @expo/ui
└── src/
    ├── components/
    │   ├── ui/              # atoms — RNR installs here
    │   ├── patterns/        # molecules: FormField, ListRow, Stat
    │   ├── blocks/          # organisms: FeedCard, charts, Quiz
    │   └── layout/          # screen templates: ScreenShell, SplitView, SpecScreen
    ├── catalog/             # view-spec registry, renderer, action dispatch
    ├── theme/               # design tokens + providers  (LEAF: imports nothing from the app)
    │   ├── palette.ts       # tier 1 primitives
    │   ├── tokens.ts        # tier 2 semantic, derived from palette
    │   ├── theme-provider.tsx
    │   └── density.ts       # tier 3 density tokens
    ├── lib/
    │   ├── utils.ts         # cn() — RNR's doctor checks this exact path
    │   ├── theme.ts         # NAV_THEME — RNR's doctor checks this exact path
    │   └── format/          # money.ts · date.ts — see §5
    ├── hooks/               # cross-cutting hooks only
    ├── types/               # genuinely global types
    ├── features/            # the five pillars — see below
    └── dev/                 # not shipped: token-preview and future dev tools
```

Three paths are **pinned by external tooling** and must not move: `src/components/ui/` (`components.json`), `src/lib/utils.ts` and `src/lib/theme.ts` (RNR doctor), `global.css` (metro config).

### Features are the unit of organisation

Group by *what code is for*, not *what it is*:

```
src/features/finance/
├── api/          # TanStack Query hooks: useTransactions, useCreateTransaction
├── components/   # finance-only UI: TransactionRow, BudgetMeter
├── model/        # Zod schemas, derived types, pure domain functions
├── screens/      # FinanceScreen, TransactionDetailScreen
└── index.ts      # the feature's PUBLIC surface — the only legal import path
```

Five features: `home`, `finance`, `work`, `learning`, `profile`.

Rationale: the pillars are genuinely independent and will be built at different times. Finance has transactions and budgets; Learning has courses and progress. There is no reason for those to share a `screens/` folder. It also makes extraction to a package a directory move rather than a hunt across six folders.

### Target — monorepo, not yet migrated

```
urOS/
├── pnpm-workspace.yaml      # packages: apps/* packages/*  +  nodeLinker: hoisted
├── turbo.json
├── package.json             # resolutions pinning ONE react and ONE react-native
├── apps/
│   ├── mobile/              # everything currently at the repo root
│   └── api/                 # NestJS
└── packages/
    └── schema/              # Zod domain schemas — the contract
```

**Migrate when the NestJS app starts.** Not before — there is nothing to share yet.

Extract to `packages/` only on the **second consumer, never in anticipation.** `schema` qualifies the moment the API exists. `ui` and `theme` do not: the API will never import a Button. They move when a web app appears.

Expo configures Metro for monorepos automatically on SDK 52+ — no `watchFolders` / `nodeModulesPaths` / `disableHierarchicalLookup` needed. If that config exists, delete it.

---

## 3. Dependency rule

Imports flow **downward only**:

```
widgets/           →  theme/ ONLY (values — never JSX, className, or hooks)

App.tsx / src/app/ →  anything
    └─ features/   →  catalog/ · components/ · theme/ · lib/ · hooks/ · types/
        └─ catalog/    →  components/ · theme/ · lib/
            └─ components/ →  theme/ · lib/ · hooks/ · types/   (inside: layout → blocks → patterns → ui)
            └─ lib/ hooks/ types/ →  theme/
                └─ theme/  →  nothing
```

Two prohibitions carry the weight:

- **A feature never imports another feature.** If Home needs a balance from Finance, it imports `features/finance` (the barrel), never `features/finance/api/use-transactions`. If two features need the same thing, it isn't feature code — promote it to `components/` or `lib/`.
- **`components/` never imports from `features/` or `catalog/`.** Inside it, each level imports only the levels below ([`docs/component-library.md`](docs/component-library.md) §3).
- **`components/ui/` never imports from `features/`.** That inverts the dependency and makes the shared layer un-extractable. If a "shared" component needs a feature's type, it isn't shared.

Enforce with `eslint-plugin-import`'s `no-restricted-paths` once the structure lands. A rule nobody *can* break beats one everybody agrees with.

---

## 4. Design token architecture

Three tiers, strictly one-directional. **Components reference component tokens; component tokens reference semantic tokens; only semantic tokens reference primitives. Never reach across tiers.**

| Tier | Lives in | Example |
|---|---|---|
| 1 · primitive | `src/theme/palette.ts` | `palette.pink[500]` = `#FF2D87` |
| 2 · semantic | `src/theme/tokens.ts` → CSS vars | `--brand`, `--surface-1`, `--pnl-gain` |
| 3 · component | `tailwind.config.js`, `density.ts`, cva maps | `bg-brand`, `d.card`, `buttonVariants` |

Tier 2 is **derived** from tier 1, never retyped — the only way to obtain a value is `ch(palette.*)`. Two consumers read tier 2: `theme-provider.tsx` wraps it in `vars()` for the NativeWind tree, and `lib/theme.ts` converts back to hex for React Navigation, which styles native containers outside that tree and cannot read CSS variables.

Semantic values are stored as **space-separated RGB channels** (`255 45 135`), not hex, because Tailwind's `rgb(var(--x) / <alpha-value>)` mapping needs that form for opacity modifiers to work.

### Runtime axes

| Axis | Values | Mechanism | Read via |
|---|---|---|---|
| Theme | `dark` (default) · `light` | `vars()` on the provider View | `useTheme()` |
| Density | `comfortable` · `compact` | static class map + React context | `useDensity()` |

Both are **global user settings**, both read via hooks — never passed as props.

Density does **not** introduce a second spacing scale. The spec's scale (4·8·12·16·20·24·32·40·48·64) already maps onto Tailwind's defaults untouched; density only changes *which step* a component reaches for. It lives at tier 3.

### PnL convention — standard only

**urOs supports the standard convention only: green up, red down.** Decided 18 Aug 2026.

The design spec originally called for a user-switchable `[data-pnl="classic"]` red-up variant. It was built, then deliberately removed. The Vietnamese market — the primary audience — uses green-up. Red-up belongs to the Chinese, Taiwanese, Japanese and Korean markets, which urOs does not target.

**Do not pre-build the switch.** The cost of adding it later is near zero and paid only if it's ever needed:

- The `--pnl-gain` / `--pnl-loss` token names are convention-neutral — they say *what the colour means*, not what colour it is
- Components reference the roles `gain` and `loss`, never `emerald` or `rose`
- So restoring it is a swap of four values in `theme/tokens.ts` plus a `pnl` prop on the provider. **Zero component changes.**

That property is the entire reason semantic token naming was worth the effort, and it's why deferring this costs nothing.

⚠️ The `urOs Design System` doc still contains the older instruction to architect for `[data-pnl="classic"]`. **This file supersedes it.**

---

## 5. Invariants

These are not style preferences. Each one has already caused a bug or is guaranteed to.

**Money is an integer. Always.** Store minor units plus a currency code:

```ts
const amountMinor = 411806;   // $4,118.06
const currency = 'USD';       // VND is zero-decimal — the integer IS the đồng
```

Floats lose cents in ways that surface months later as an untraceable off-by-a-penny balance. In Postgres: `bigint` for the amount, `char(3)` for the currency — never `float`, never `real`. Format only at the very edge, via `lib/format/money.ts`.

**Number presentation follows the spec's rules, in one place.** `−` (U+2212) not a hyphen for negatives at rest. `·` (U+00B7) for metadata separators. `$4,118.06`, never `~$4.1k`, never rounded to flatter a win or hide a loss. `tabular-nums` on every digit. If each screen formats its own money one of them will use a hyphen and nobody will notice for months — hence a single module, shared by the app *and* the widgets.

**Server state and client state are different things.** Anything from the API belongs to TanStack Query. Anything about the UI — active tab, sheet open, theme, density — is React state or context. Never fetch into `useState` and hand-roll invalidation.

**Tailwind fails silently.** An unmatched utility produces no rule and no warning. After adding any custom theme key, compile and grep before trusting it:

```bash
npx tailwindcss -i global.css -o /tmp/out.css && grep -c '\.your-class' /tmp/out.css
```

This has caught two real bugs: `bg-brand/12` generated nothing (opacity modifiers must exist in `theme.opacity`; the default scale has no 12/18/24), and `border-hairline` collided between `borderWidth` and `colors`.

**React Native has no font inheritance.** A family set on a parent does nothing. Every `Text` variant names its family explicitly, or it silently falls back to the system font.

**`vars()` takes one complete bare object.** Never a conditional array — `style={[cond && vars(...), ...]}` leaves falsy holes NativeWind does not resolve. Each theme is a full variable set, not a diff.

**A control must render next to what it controls.** An off-screen effect is indistinguishable from a no-op. Applies to the token preview and to real settings screens alike.

**Touch targets are 44pt minimum.** The spec's `sm` button is 32 and compact `chip` is 28. Those keep their visual size and get `hitSlop` — which is a strong argument for them being components, since a component can guarantee the `hitSlop` is never forgotten.

**The `widgets/` folder runs in a separate iOS process.** It is SwiftUI via `@expo/ui`. `className`, NativeWind and hooks do nothing there. It may import *values* from `theme/` and nothing else.

---

## 6. Conventions

- **File names: kebab-case.** `list-row.tsx`, `use-transactions.ts`.
- **Barrels: one per feature, nowhere else.** `index.ts` exists to define a public surface. Adding one to every folder creates import cycles and makes Metro's job harder for no benefit.
- **Components own their variants.** The cva map lives next to the component, not in a central `variants.ts`.
- **`@/` means `src/`.** Configured in `tsconfig.json`.
- **`ios/` is generated output.** The widget target comes from the `expo-widgets` plugin and the fonts from `expo-font`. It is currently committed, which has produced two ~400-line `project.pbxproj` diffs that were pure UUID churn. It should be gitignored and regenerated with `npx expo prebuild`.

### Build a vertical slice, not a layer

Do not build the whole API before any screen exists — you would be designing endpoints for screens you haven't designed. Do not build the whole app against mocks — you would discover the data model is wrong after everything is built.

1. Model the domain (`accounts`, `transactions`, `categories`) — the one artifact both sides depend on
2. One slice all the way through: table → Nest module → generated types → screen
3. Then widen

---

## 7. Rejected, with reasons

Recorded so they aren't re-proposed without new information.

| Rejected | Instead | Reason |
|---|---|---|
| Supabase | NestJS + Postgres | Learning NestJS and Postgres is an explicit goal. Efficiency lost knowingly. |
| Next.js + Solito | Expo Router's web output | urOs is private and behind a login — no SSR or SEO to justify a second framework. Solito's last release was Oct 2025. |
| Turborepo *now* | pnpm workspaces when the API lands | Nothing to orchestrate with one package. |
| `packages/ui`, `packages/tokens` *now* | keep in `apps/mobile` | The API has no UI. Extract on the second consumer. |
| NativeWind 5 / Tailwind 4 | NativeWind 4 + Tailwind 3.4 | v5 is still `preview.4`. |
| CSS variables for spacing | static class maps | NativeWind documents `vars()` for colours only; `useUnstableNativeVariable` is marked unstable. |
| Prisma | Drizzle | Abstracts SQL almost entirely — you would learn Prisma, not Postgres. |
| tailwind-merge v3 | v2 | v3 targets Tailwind 4. |
| Classic (red-up) PnL | standard only — green up, red down | Vietnamese market convention is green-up. Restoring it later costs four values and no component changes — see §4. |

---

## 8. Open

- **Auth shape.** Email/password, SSO, or both. Constraint: Apple *requires* Sign in with Apple if any other social login is offered (App Store Guideline 4.8) — so email/password alone is fine, Google alone is a rejection.
- **PIN / biometric lock** on app open.
- **Onboarding scope.**
- **Navigation design** — mobile tab label visibility, active state style, quick-add placement, web nav layout (left rail vs top bar). These block the bottom nav; everything else can proceed.
- **Web sign-in and lock.** Device pairing and Face ID cover the phone; the browser needs its own way to hold the token (no secure store on web) and to lock.
- **HarmonyOS Sans licence review** before public release.
