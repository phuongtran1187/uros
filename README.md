# urOS

A personal OS, second brain and assistant — for one person first. Also a project to learn mobile, backend and AI integration.

Status: `ai/` runs: the `personal-os` MCP server (26 tools over the Obsidian vault) that Claude Code uses. The rest is the plan, the docs and the design-system parts carried over from the first Expo app.

## Layout

| Folder | What | Status |
|---|---|---|
| `mobile/` | Expo app for iOS and web (one codebase): renders screens from view specs | carried-over theme, UI primitives, brand, fonts, i18n; app not scaffolded yet |
| `backend-go/` | Go API: the only owner of the data (Obsidian vault first) | empty |
| `ai/` | FastMCP server `personal-os` over the vault (replaces `personal-os-mcp`); later FastAPI chat and proactive jobs over the Go API | runs — see [`ai/README.md`](ai/README.md) |
| `schema/` | JSON Schemas: domain types, view specs, component catalog | empty |
| `ops/` | launchd, Tailscale, backup scripts | `backup-vault.sh` |
| `docs/` | vision and project docs | |
| `plans/` | plans and reports (local only, git-ignored) | |

## Read first

- [`docs/project-overview-pdr.md`](docs/project-overview-pdr.md) — vision, goals, scope
- [`docs/code-standards.md`](docs/code-standards.md) — coding rules per language (Python now)
- [`docs/component-library.md`](docs/component-library.md) — UI components: levels, rules, catalog for view specs, web + mobile
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — mobile decisions, tokens, invariants (backend sections still being updated, see the plan)
