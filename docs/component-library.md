# Component library

How urOS builds its UI components: one library for iOS, Android and web, organised by atomic levels, with a typed catalog the backend and the AI use to compose screens.

Every plan that adds or changes UI follows this file. If a plan needs to break a rule here, change this file first, with the reason.

Related: [`project-overview-pdr.md`](project-overview-pdr.md) (goals 1 and 5, principles 3 and 4), [`../ARCHITECTURE.md`](../ARCHITECTURE.md) (tokens, invariants, dependency rule).

---

## 1. Why it exists

The library serves the product goals, not the other way round:

| Product goal (PDR) | What the library must give |
|---|---|
| One app for the day | Components for every module: Home, Finance, Planner, Learning, Calendar, You, Chat |
| Server-driven screens | A fixed, typed **catalog** the Go backend renders screens from, so a new card or lesson type needs no app release when it reuses the catalog |
| AI output is untrusted input | Catalog props that can be validated by a schema: typed values, semantic tones, allow-listed actions, no free styles |
| Pure components | Props in, `onAction` out; no fetching, no feature imports |
| Own the data, private network | Web runs from the same codebase over the tailnet; no public hosting, no second framework |
| Learn by building | Building primitives, a renderer and a cross-platform kit is itself a learning goal |
| Personal app | The owner picks the look (accent colour, neutrals, corner radius, style, density) at runtime, like shadcn/ui themes |

What it is **not**: a no-code UI builder (PDR non-goal). The catalog stays small and is owned by code. It grows when a real screen or spec needs something, not in advance.

## 2. Platforms

- **One codebase**: Expo Router with its web output (iOS, Android, web). No Next.js or Solito (ARCHITECTURE.md §8).
- **Priority**: iOS first. Web must work and feel right in a desktop browser on the tailnet. Android must build.
- **Same component, same API on every platform.** Platform differences live inside the component (`Platform.select`, `web:` classes) or in a `.web.tsx` / `.native.tsx` file pair, never in the caller.
- Every component is checked on a phone width and a desktop width, in dark and light, comfortable and compact.

### Platform rules

| Concern | Rule |
|---|---|
| Input | Every gesture (swipe, long press, drag) has a button or keyboard alternative. Web adds hover, a visible focus ring and keyboard handling. |
| Layout | Layouts change by breakpoint: bottom tab bar and one column on phones; side navigation and list + detail on wide screens. |
| Native-only APIs | Wrapped in `lib/` with a `.web.ts` version (secure storage, biometric lock, push). Components never call them. |
| Motion | Reanimated; every animation has a reduced-motion path (swap content without travel). |
| Gestures | react-native-gesture-handler (works on web). |
| Styling | Uniwind + Tailwind 4: the same `className` on iOS and web. No `group-*` variants on native (they have no effect there); style children through a context or the pressed state. Components from other libraries (safe-area-context, lucide) ignore `className` on iOS until wrapped with `withUniwind`; use the wrapped ones in `ui/` (`safe-area-view`, `icon`). |
| Charts | `react-native-svg` + `d3-scale` / `d3-shape`. The same SVG on every platform; no Skia, so no CanvasKit download on web. |
| Lists | FlashList for long lists. |
| Fonts | HarmonyOS Sans loaded on every platform; each `Text` variant names its family (ARCHITECTURE.md §6). |

Before adding any library, check it supports both native and web in the current Expo SDK. If it doesn't, wrap it behind a component with a `.web.tsx` version, or pick another.

## 3. Theming: the owner changes the look at runtime

Like shadcn/ui on the web: components are copied into the repo (we own and edit the code), and the look comes from tokens the user can switch, not from the components. In urOS the switches are runtime settings in **You**, applied live, persisted on the device.

| Axis | Values (start set) | Changes | Mechanism |
|---|---|---|---|
| Mode | `dark` (default) · `light` | surfaces, text, lines | Uniwind theme (`light` / `dark` variants in `global.css`) |
| Accent | `pink` (default) · `violet` · `blue` · `teal` · `amber` · `zinc` | the `--brand*` tokens: primary buttons, focus ring, selection, active tab, brand tone | CSS variables updated at runtime, one full scale (50–900) per accent in `palette.ts` |
| Neutral | `zinc` (default) · `slate` · `stone` | the grey scale behind `--color-bg`, `--color-surface-*`, `--color-fg-*`, `--color-hairline` | CSS variables updated at runtime |
| Radius | `none` · `sm` · `md` (default) · `lg` · `full` | corners of cards, inputs, buttons, sheets | `--radius` updated at runtime; `rounded-sm`…`rounded-xl` derive from it |
| Style | `soft` (default: filled surfaces, pill buttons) · `outline` (hairline borders, flat surfaces) | borders vs fills, shadows, button shape | class map (`theme/style.ts`) + cva variants that read it |
| Density | `comfortable` (default) · `compact` | spacing and control heights | class map (`theme/density.ts`) |

Rules:

- **Components never hard-code a themed look.** Corners use the radius scale (`rounded-sm`…`rounded-xl`), never pixel values; colours use semantic classes, never palette names; borders, fills and shadows that depend on the style come from `useStyle()`. Structural shapes stay literal (`rounded-full` on an avatar or a dot).
- **Meaning colours don't follow the accent.** `gain`, `loss`, `warning`, `info` are fixed (ARCHITECTURE.md §5). Accents close to them in hue (emerald, rose, red) are not offered, so "primary" never reads as "profit" or "loss".
- **Every accent passes contrast** in both modes: `--on-brand` on `--brand` ≥ 4.5:1, `--brand` as text on `--bg` ≥ 3:1. A unit test checks every accent × mode. `--on-brand` is chosen per accent (white or near-black).
- **Presets, not free values, at first.** A custom hex accent needs a generated 50–900 scale and the same contrast test; add it only when the owner asks.
- **One appearance provider owns all axes** (`AppearanceProvider mode accent neutral radius style density`). It applies mode with `Uniwind.setTheme`, writes accent, neutral and radius variables to **both** themes with `Uniwind.updateCSSVariables`, and provides style and density through context. The library doesn't store the values; the app reads and writes them (MMKV) and passes them in. React Navigation colours and SVG fills derive from the same active set.
- **Specs never set the look.** View specs use tones (`brand`, `gain`, …); the owner's theme decides what `brand` looks like. The AI can't override it.
- **A new axis value is data, not code**: adding an accent is a palette scale + a preset entry; adding a style is a class map entry. Zero component changes, the same property that made PnL colours cheap (ARCHITECTURE.md §5).

The preview route (§8) has pickers for every axis, so it doubles as the theme editor.

## 4. Levels and folders

Components follow atomic design. The folder names say what is inside; the atomic level is the rule for what may import what.

| Level | Folder (`mobile/src/`) | What goes here | Examples |
|---|---|---|---|
| Tokens | `theme/` + `global.css` | Palette, presets, semantic CSS variables, density, style and tone maps, the appearance provider | `palette.ts`, `presets.ts`, `density.ts`, `style.ts`, `tones.ts` |
| Atoms | `components/ui/` | One element, no domain meaning. RNR components install here (path pinned by `components.json`). | Button, Text, Input, Badge, Stack |
| Molecules | `components/patterns/` | A few atoms with one job, no layout of their own | FormField, ListRow, Stat, EmptyState |
| Organisms | `components/blocks/` | A self-contained region of a screen; can stand alone in a spec | FeedCard, ChartBar, Quiz, List, HabitGrid |
| Templates | `components/layout/` | Screen shapes with slots, no data; the only level that reads the window size (`useBreakpoint`) | ScreenShell, SplitView, SheetScreen |
| Catalog | `catalog/` | Registry, renderer, action dispatch, prop schemas for the components exposed to view specs, and SpecScreen (a ScreenShell around the renderer) | `registry.tsx`, `spec-view.tsx`, `spec-screen.tsx` |
| Pages | `app/` + `features/*` | Routes and feature code: fetch data, fill a template | `features/finance/screens/` |

Where a new component goes:

- One job, no layout of its own → **pattern**.
- Fills a region of a screen and makes sense alone in a spec → **block**.
- Knows a domain type (Transaction, Habit, Lesson) → **`features/<module>/components/`**, built from patterns and blocks.
- Unsure → start as a pattern; promote it when a second use shows it is a block.

### Import rule

Each level imports only from levels below it:

```
app/, features/  →  catalog/ · components/* · lib/ · hooks/ · theme/
catalog/         →  components/* · lib/ · theme/
layout/          →  blocks/ · patterns/ · ui/ · lib/ · hooks/ · theme/
blocks/          →  patterns/ · ui/ · lib/ · theme/
patterns/        →  ui/ · lib/ · theme/
ui/              →  lib/ · theme/
```

`components/*` never imports `features/` or `catalog/`. Only layouts import `hooks/` (for `useBreakpoint`): atoms, patterns and blocks adapt by platform or by props, never by window width, so they behave the same inside a SplitView pane as on a full screen. `hooks/` imports only `lib/` and `theme/`. Enforced by `import/no-restricted-paths` in `mobile/eslint.config.js` (`pnpm lint`).

## 5. Component rules

Every component in `components/`:

1. **Pure.** Props in, callbacks out (`onPress`, `onChange`, `onAction`). No data fetching, no TanStack Query, no navigation calls, no feature imports. Theme, style and density come from their hooks (§3, ARCHITECTURE.md §5); nothing else is read from context except the parent-to-child style contexts (`TextClassContext`).
2. **Strings come in as props.** Components don't call i18n; the caller (or the spec) passes translated text.
3. **Tokens only.** Semantic classes (`bg-surface-1`, `text-gain`); never hex, never raw palette names, never inline colour styles. Radius, borders and shadows come from `useStyle()` (§3).
4. **Variants with `cva`**, defined next to the component and exported (`buttonVariants`) so others can reuse the look without wrapping.
5. **`className` merged last** with `cn()`, and `...props` spread, so callers can adjust layout.
6. **Values with meaning are typed.** Money, numbers, percents, dates and durations are rendered by the `ValueText` atom through `lib/format/` (one formatter, ARCHITECTURE.md §6), with tabular digits.
7. **Accessible.** Roles and labels set; headings have levels; touch targets ≥ 44pt (`hitSlop` on small sizes); state changes are announced; contrast checked in both themes.
8. **Committed value vs. gesture progress.** For drag, swipe and slider components, the parent owns the committed `value`; the component owns only the in-flight progress. On release it commits or restores, and only the committed value is announced.
9. **Resilient.** Handles long text (Vietnamese is longer than English), empty and loading states, fast repeated taps and an interrupted gesture.
10. **Kebab-case file names**, one component family per file (`list-row.tsx`).

### Interaction checklist

For any component that responds to more than a tap, write these down before coding (a short comment at the top of the file or the PR description):

- **State**: resting view, input, in-between states, what commits, what cancels, where focus ends up.
- **Layout**: what stays anchored; bounds, clipping and wrapping at both ends.
- **Motion**: separate tracking the finger from the release animation; the reduced-motion version.
- **Alternatives**: the button or keyboard path for each gesture.

Real-app recordings in [21ar/open-ui](https://github.com/21ar/open-ui) are a good reference for this step. Use them to study behaviour; use urOS tokens and original assets.

## 6. The catalog: what the backend and AI can use

The catalog is the vocabulary of view specs. A spec is a tree of nodes `{ id, type, v?, props, children?, action?, fallback? }`. The full format lives in `schema/`; these rules keep it safe and good-looking whoever writes the spec:

| Rule | Why |
|---|---|
| **One JSON Schema per catalog component** in `schema/`; Zod (app) and Pydantic (Python) types generated from it; Go validates at runtime | The schema is the contract and the AI's manual: Claude gets it as structured output, Go rejects anything outside it |
| **Typed values**: `money {amount_minor, currency}`, `number`, `percent`, `date`, `duration` | The app formats them in one place, per locale; the AI never writes "1.250.000đ" |
| **Semantic tones only**: `neutral · brand · gain · loss · warning · info` | No hex in specs, so no off-brand screens |
| **Icons from an allow-list** (Lucide names) | Unknown names can't break a screen |
| **Actions are data**: `navigate`, `open_view`, `api`, `open_form`, `chat`, `report_result`, `share`, `copy` | Components only call `onAction`; one `dispatch` in the catalog does the work |
| **Every node can carry `fallback` text**; unknown `type`/`v` renders it | New components never crash older app versions |
| **Versioned per component** (`v`); additive props keep the version, renames and removals bump it | The backend can serve specs to an older app |
| **Limits**: depth ≤ 8, ≤ 300 nodes, strings ≤ 20k chars, images only from allowed hosts | Bad or hostile AI output can't hang or leak |
| **No custom styles, no client-side expressions, no generic server-defined forms** | Keeps the catalog small and the UX designed; data entry uses native forms |

Not every component is in the catalog. Atoms like `Input` or `Popover`, and native forms, are app-only. A component joins the catalog when a spec needs it, with its schema, an example spec in `schema/examples/` and a preview entry.

### How the app uses the contract

- `mobile/scripts/gen-catalog.mjs` (`pnpm gen:catalog`) bundles `schema/` into `src/catalog/generated/`: one JSON Schema, TypeScript types and the example specs. A test fails when they are stale.
- Zod validators are built from that bundle at runtime (`z.fromJSONSchema`), so the app and the backend read the same file; tests also check every example with ajv, an independent validator.
- `SpecView` renders a spec. It checks the limits on the raw JSON first (so a hostile spec can't exhaust the validators), then the envelope, then each node's props. In development (`strict`) a broken spec throws with the node path; in release a broken node shows its `fallback` (or nothing) and the issue is logged.
- `src/catalog/registry.tsx` maps `Type@version` to atoms. Components never import the catalog: the registry passes plain props and an `onPress` that dispatches the node's action.
- `CatalogProvider` gives the screen's `dispatch` and the API base URL; `/v1/files` images load only when that base is given, https images only from an allow-list of hosts, and anything else shows its `alt` text. In release, a render crash inside a spec shows a short message instead of taking the app down.
- The preview lists every example spec under **View specs**, and shows the last dispatched action.

## 7. Inventory

The components the PDR modules need. **[C]** = exposed in the catalog. **[W]** = web or wide screens only. Build atoms early (cheap, mostly from RNR); build patterns and blocks when a module needs them.

### Atoms (`components/ui/`)

Text [C] · Icon · Button [C] · IconButton · Link · Badge [C] · Chip · Avatar · Image [C] · AspectRatio · Separator [C] · Skeleton · Spinner · ProgressBar [C] · ProgressRing [C] · Stack [C] · Grid [C] · Card surface [C] · Input · Textarea · Label · Checkbox · Switch · RadioGroup · Select · ToggleGroup (segmented) · Slider · Kbd [W] · **ValueText** [C] (typed values through `lib/format`)

From RNR, taken as needed and rethemed: accordion, alert, alert-dialog, avatar, badge, checkbox, collapsible, dialog, dropdown-menu, icon, input, label, popover, progress, radio-group, select, separator, skeleton, switch, tabs, textarea, toggle-group. Web-leaning ones (hover-card, menubar, tooltip, context-menu) only when a wide-screen layout needs them.

### Patterns (`components/patterns/`)

FormField · MoneyInput · DateField · SearchBar · FilterChips · ListRow [C] · Stat [C] · Delta · Callout [C] · EmptyState [C] · Toast · ConfirmDialog · ActionMenu (dropdown on web, action sheet on phones) · Tooltip [W] · AccordionItem · StreakDots [C] · ChartLegend · MarkdownView [C] · CodeBlock [C] · MathView [C] · AudioPlayer [C] · GradeButtons · LoadMore · ButtonRow [C] · QuickAdd [C] · Section [C]

### Blocks (`components/blocks/`)

List [C] · StatRow [C] · FeedCard [C] · Tabs [C] · ChartBar [C] · ChartLine [C] · ChartDonut [C] · Sparkline · HabitGrid [C] · Agenda [C] · CalendarMonth · Checklist [C] · Steps [C] · Quiz [C] · Flashcard [C] · FillBlank [C] · CodeExercise [C] · FunctionGraph [C] · ChatThread · ChatComposer · ChatPrompt [C] · Sheet · TabBar · SideNav [W] · AppHeader

### Layout (`components/layout/`)

ScreenShell (header, scroll, pull-to-refresh, offline banner) · TabbedScreen · SheetScreen · LessonLayout · SplitView [W] (list + detail). SpecScreen (renders a view spec) is built from ScreenShell but lives in `catalog/`, because it uses the renderer.

### By module

| Module | Main pieces |
|---|---|
| Home | FeedCard, StatRow, Checklist, ChatPrompt, Agenda |
| Finance | Stat, ListRow → TransactionRow, ChartBar/Donut/Line, MoneyInput, FilterChips, List |
| Planner | ListRow → TaskRow, Checklist, HabitGrid, StreakDots, Progress |
| Learning | MarkdownView, CodeBlock, MathView, Steps, Quiz, Flashcard, FillBlank, CodeExercise, FunctionGraph, AudioPlayer, GradeButtons |
| Calendar | Agenda, CalendarMonth |
| You | FormField, Switch, ToggleGroup, ListRow |
| Chat | ChatThread, ChatComposer, and any catalog block inside a reply |

## 8. Preview and definition of done

A dev-only route (`mobile/src/dev/`) shows every component and renders every `schema/examples/*.json` spec. It is the style guide and the visual regression check. It has switches for every theme axis (mode, accent, neutral, radius, style, density), language and width (phone / desktop).

A component is done when:

- [ ] It follows §5 and sits at the right level (§4).
- [ ] It appears in the preview with its variants and states (empty, loading, long text, disabled, error).
- [ ] It works on iOS and in a desktop browser: touch, mouse, keyboard, focus, screen reader, reduced motion.
- [ ] It looks right in both modes, every accent, both styles, the radius extremes (`none`, `full`) and both densities, with no hard-coded themed look (§3).
- [ ] If it is in the catalog: schema in `schema/`, example spec in `schema/examples/`, registry entry, fallback tested.
- [ ] Typecheck and lint green.
