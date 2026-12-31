# urOS agent notes

- Read `README.md`, `docs/project-overview-pdr.md` and `plans/20261212-uros-overall-scope/plan.md` before planning or coding.
- Any UI work (components, screens, view specs) follows `docs/component-library.md`. Change that file first if a plan needs to break its rules.
- Go owns the data. Python and the app only talk to the Go API. Exception until the Go backend exists: the Python MCP server reads and writes the vault directly, behind its storage interface.
- `plans/` is git-ignored and lives only in the main checkout; worktrees do not have it.

## mobile/: Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v58.0.0/ (Markdown index: https://docs.expo.dev/llms.txt) before writing any code.
