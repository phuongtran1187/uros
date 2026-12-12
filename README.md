# urOS

A personal OS, second brain and assistant — for one person first. Also a project to learn mobile, backend and AI integration.

Status: **skeleton.** Only the plan, the docs and the design-system parts carried over from the first Expo app exist. Nothing runs yet.

## Layout

| Folder | What | Status |
|---|---|---|
| `mobile/` | React Native (Expo) app: renders screens from view specs | carried-over theme, UI primitives, brand, fonts, i18n; app not scaffolded yet |
| `backend-go/` | Go API: the only owner of the data (Obsidian vault first) | empty — phase 1 |
| `ai-python/` | FastAPI + FastMCP: MCP tools, in-app chat, proactive jobs | empty — phase 2 |
| `schema/` | JSON Schemas: domain types, view specs, component catalog | empty — phase 1 |
| `ops/` | launchd, Tailscale, backup scripts | empty |
| `docs/` | vision and project docs | |
| `plans/` | plans and reports | |

## Read first

- [`docs/project-overview-pdr.md`](docs/project-overview-pdr.md) — vision, goals, scope
- [`plans/20261212-uros-overall-scope/plan.md`](plans/20261212-uros-overall-scope/plan.md) — architecture and roadmap
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — mobile decisions, tokens, invariants (backend sections still being updated, see the plan)

## History

The first Expo app lives in `../urOS-expo-legacy` (git history, remote `phuongtran1187/urOs`). This repo started fresh on 12 Dec 2026; files under `mobile/` were copied from it without history.
