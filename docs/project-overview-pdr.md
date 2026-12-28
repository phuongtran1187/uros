# urOS — project overview (PDR)

Last updated: 28 Dec 2026.

urOS is a personal OS, second brain and assistant. It is built for one person first (the owner), and it is also a way to learn mobile, backend and AI integration by building something real.

Related: [`ARCHITECTURE.md`](../ARCHITECTURE.md) (system, stack, tokens, invariants), [`component-library.md`](component-library.md) (UI components) and the plan [`plans/20261212-uros-overall-scope/`](../plans/20261212-uros-overall-scope/plan.md) (architecture, roadmap; `plans/` is local only, not tracked in git).

---

## 1. Problem

- Personal data is spread out: money in an Obsidian vault, tasks and habits in the same vault, calendar in another app, learning notes somewhere else. Each tool shows one slice. Nothing shows "my day" in one place.
- The vault works well with Claude (through the `personal-os` MCP server) on a laptop, but on the phone it is only Obsidian tables. There is no fast mobile entry, no summary, and no proactive help.
- Assistants answer when asked. They do not notice "your Claude subscription is due tomorrow and the VIB card is at its limit" on their own.
- Learning content (code, math, English) needs interactive formats — quizzes, flashcards, exercises — that a markdown note cannot give.

## 2. Goals

1. **One app for the day.** Home shows today: tasks, habits, money, events, and cards the assistant made.
2. **Own the data.** Data stays on the owner's laptop, in plain files first. No third-party backend.
3. **Assistant with hands.** Chat in the app can read and change data through the same tools Claude Code uses (MCP).
4. **Proactive, not noisy.** Scheduled jobs create Home cards and a few push notifications, with quiet hours and limits.
5. **Server-driven screens.** The backend decides what a screen shows; the app renders it from a fixed, typed component catalog ([`component-library.md`](component-library.md)). New lesson types or card types need no app release when they reuse the catalog.
6. **Learn by building.** Each layer has explicit learning goals (§7). When "fastest" and "teaches more" conflict, the plan says which one it picks and why.

## 3. Non-goals (for now)

- Multi-user, sharing, teams. The design must not *block* this later (§5), but nothing is built for it.
- Cloud hosting, App Store release, public sign-up.
- Bank sync or automatic transaction import from banks.
- Offline writes from the phone. Offline is read-only cache in v1.
- Android polish. iOS first; Android must build but is not tuned.
- A separate web app. The web version is the same Expo codebase, served on the tailnet; it must work well in a desktop browser but gets no web-only features.
- Replacing Obsidian. The vault stays readable and editable by hand.
- A general no-code UI builder. The catalog is small and owned by code.

## 4. Users

| User | Needs |
|---|---|
| **Owner (primary, only user in v1)** | Vietnamese, VND-first with some USD. Uses iPhone + Mac. Logs spending by chat ("ăn trưa 85k tiền mặt"). Learning English, code, math. Wants an assistant that knows their data. |
| **Claude agents** (Claude Code, Orca, in-app chat) | A stable tool surface (MCP) with clear rules and safe writes. |
| **Future: family / friends** | Separate data per person. Not designed in detail; only "don't block it". |

## 5. Principles

1. **Go owns the data.** Only the Go backend writes data. Python and the app go through its API. One place for rules (validation, money, FX). Until the Go backend exists, the Python MCP server reads and writes the vault directly, behind a storage interface; moving it onto the Go API is a new adapter, not a rewrite.
2. **Contract first.** One schema folder defines domain types, view specs and components. Go, Python and TypeScript are generated or checked from it.
3. **Pure components.** Catalog components get props and emit actions. They do not fetch data or know about features.
4. **AI output is untrusted input.** Every AI-made view spec, card or lesson is validated against the schema by Go before it is stored or shown. Unknown block → text fallback.
5. **Deterministic first, LLM second.** Jobs decide *what* matters with plain code (rules, queries). The LLM writes the words, or makes content (lessons). Cheaper, testable, and less noisy.
6. **Storage behind an interface.** Vault first; SQLite/Postgres later is an adapter change, not a rewrite.
7. **Vertical slices.** One feature end-to-end (vault → Go → schema → app) before widening. Same rule as `ARCHITECTURE.md` §7.
8. **Money is an integer in the domain.** Minor units + currency code everywhere past the storage adapter (`ARCHITECTURE.md` §6). The vault keeps decimals for compatibility; the adapter converts.
9. **Single user, multi-user-ready.** Every request has a resolved user/principal; every store call takes it. In v1 it is always the owner.
10. **Private network only.** Nothing listens on the public internet. Phone → laptop through Tailscale.

## 6. Feature scope per module

Priority: **P1** = in the first usable version of that module, **P2** = soon after, **P3** = later/idea.

### Home (direction A: "Today feed")

| Feature | Priority |
|---|---|
| Today summary: overdue/due tasks, habits left today with streaks, money month-to-date, subscriptions due ≤3 days | P1 |
| Quick chat input ("ăn trưa 85k", "what's due?") opening the chat sheet | P1 |
| Feed of assistant cards (brief, reminders, warnings, suggestions) with actions: do, snooze, dismiss | P1 |
| Next calendar events | P2 |
| Morning brief and evening review cards | P2 |
| Home iOS widget (today summary) | P3 |

### Finance (tabs: Overview, Spending, Recurring, Investments)

| Feature | Priority |
|---|---|
| Accounts with balances (transfers included), credit cards as negative balance | P1 |
| Transactions: list, filter, add, edit, delete (to trash); FX for non-VND | P1 |
| Transfers between own accounts | P1 |
| Overview: net position, month in/out/net, recent transactions | P1 |
| Spending: by category and by month, simple charts | P1 |
| Recurring: subscriptions, monthly/yearly cost, due/overdue, record payment | P1 |
| Budgets per category with warnings | P2 |
| Investments: holdings and value (new data model, source TBD) | P3 |

### Planner (work, tasks, habits)

| Feature | Priority |
|---|---|
| Tasks: list by due/priority, add, update status, attach to project | P1 |
| Projects with open/done counts and status | P1 |
| Habits: check in today, streaks, last-30-days grid | P1 |
| Today/This week views | P2 |
| Recurring tasks | P3 |

### Learning

| Feature | Priority |
|---|---|
| Learning home: fixed summary (streak, reviews due, topics in progress) | P1 |
| Topics → lessons; a lesson is a list of content blocks chosen per topic | P1 |
| Code: markdown, code block, code exercise, quiz | P1 |
| Math: LaTeX, step-by-step, function graph, quiz | P2 |
| English: flashcard, audio, fill-in-blank, spaced review | P1 |
| Interactive blocks report results; spaced-repetition schedule from results | P1 |
| AI-generated lessons on request ("teach me Go interfaces"), validated before saving | P2 |

### Calendar

| Feature | Priority |
|---|---|
| Agenda and day view of events (vault notes by default; optional Apple Calendar and Google Calendar when connected) | P2 |
| Create events in the app (vault or a connected calendar) | P2 |
| Task due dates shown on the calendar | P2 |
| Create events from chat | P3 |

### You

| Feature | Priority |
|---|---|
| Profile, language (EN/VI), appearance: mode, accent colour, neutral, radius, style, density ([`component-library.md`](component-library.md) §3) | P1 |
| Paired devices: list, revoke | P1 |
| Assistant settings: proactivity level, quiet hours, daily token budget | P2 |
| Data: backup status, export | P2 |
| Auth/onboarding: pair device with the laptop, app lock (Face ID) | P1 |

## 7. Learning goals per layer

| Layer | What to learn |
|---|---|
| **Go backend** | `net/http` (stdlib router), project layout, interfaces as storage ports, errors, `context`, table tests and golden tests, file I/O + YAML that keeps comments, `fsnotify`, goroutines for the index, JSON Schema validation, later SQLite (`sqlc`, migrations) then Postgres. |
| **Python AI service** | Python basics through the MCP server over the vault: uv packaging, typing, dataclasses/Pydantic, pathlib and file I/O, YAML round-trip, pytest + golden tests, Protocols as storage ports; then FastAPI, async/await, Claude API (tool use, streaming, prompt caching, structured output), MCP with FastMCP, scheduling jobs, cost control, eval of prompts. |
| **React Native app** | Expo Router, TanStack Query, a server-driven renderer, typed component catalogs, a cross-platform (iOS + web) component library built by atomic levels ([`component-library.md`](component-library.md)), forms, push notifications, secure storage, offline cache, iOS widgets. |
| **Contract** | JSON Schema, code generation for three languages, versioning a public contract. |
| **Infra** | Tailscale, HTTPS on a private network, launchd services on macOS, logs and simple metrics, backups. |

## 8. Success measures (personal)

- Owner logs ≥90% of spending through urOS (chat or form) for a month.
- Home is opened daily; at most 3 push notifications/day on average, and fewer than 1 in 5 cards dismissed as useless.
- Vault stays valid: Obsidian dashboards still work; the Python MCP server's parity tests keep its note formats byte-compatible.
- Each milestone ends with a short journal entry: what was learned.

## 9. Roadmap order

Python first, then Go: the owner learns one backend language at a time. The component library is pure, so it is built alongside both, against schema fixtures. Details in the plan.

1. **Python MCP over the vault** — FastMCP server in `ai/` (runs).
2. **Go backend** — finance over the vault, REST API on the tailnet.
3. **Python MCP over Go** — Go gains planner/habit endpoints; the Python storage adapter switches from the vault to the Go API; Go becomes the only programmatic writer.
4. **App: Home and Finance** — API client, data, Go-built specs, forms, navigation, on top of the component library.
5. **In-app chat + proactive cards.**
6. **Planner, Learning, Calendar.**

In parallel with 1–3: **component library** for iOS and web ([`component-library.md`](component-library.md)).
