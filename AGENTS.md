# urOS agent notes

- Read `README.md`, `docs/project-overview-pdr.md` and `plans/20261212-uros-overall-scope/plan.md` before planning or coding.
- Go owns the data. Python and the app only talk to the Go API. Exception until the Go backend exists: the phase 1 Python MCP server reads and writes the vault directly, behind its storage interface.
- `plans/` is git-ignored and lives only in the main checkout (`~/Working/AnhPhuong/urOS/plans/`); worktrees do not have it.

## mobile/: Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.
