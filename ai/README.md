# ai

The `personal-os` MCP server: 26 tools for money, habits, projects and tasks, over an Obsidian vault. Claude Code (and Orca workers) start it over stdio.

Today it reads and writes the vault directly. The storage sits behind a backend interface, so the same tools can later call the Go API instead (`UROS_BACKEND=go`) without changing.

All commands below run from this folder (`ai/` in the urOS repo).

## Setup

Needs [uv](https://docs.astral.sh/uv/). uv installs Python 3.13 itself.

```bash
uv sync
```

## The vault

The tools expect the urOS vault layout: `Finance/`, `Habits/`, `Daily/`, `Projects/`, `Tasks/`, `System/Config.md`, templates and Bases dashboards. Make a new one with:

```bash
uv run uros-init-vault /path/to/vault     # the folder must exist; existing files are never overwritten
                                          # without a path it uses PERSONAL_OS_VAULT
```

Tell the server where it is with `PERSONAL_OS_VAULT`. The examples below set it once:

```bash
export PERSONAL_OS_VAULT="/path/to/vault"
# an Obsidian vault in iCloud lives at:
#   "$HOME/Library/Mobile Documents/iCloud~md~obsidian/Documents/<vault name>"
```

To avoid typing the paths for commands you run by hand, copy `../.env.example` to `../.env` (git-ignored), fill it in, and load it with `set -a; . ../.env; set +a` or `uv run --env-file ../.env <cmd>`. The MCP server itself gets its variables from `claude mcp add -e` (below), not from `.env`.

## Try it on a dev vault

Never point experiments at the vault you use. Make a throwaway one:

```bash
mkdir -p /tmp/uros-dev-vault
uv run uros-init-vault /tmp/uros-dev-vault
PERSONAL_OS_VAULT=/tmp/uros-dev-vault uv run uros-mcp   # waits for JSON-RPC on stdin; Ctrl-D to stop
```

## Register with Claude Code

Register **one** server named `personal-os`. The name is part of every tool ID (`mcp__personal-os__add_transaction`), so permission allowlists keep working. Two servers under one name would mean two writers on one vault.

```bash
claude mcp remove personal-os --scope user        # only if one is registered already
claude mcp add personal-os --scope user \
  -e PERSONAL_OS_VAULT="$PERSONAL_OS_VAULT" \
  -- uv run --directory "$PWD" uros-mcp
claude mcp list        # personal-os: ✔ Connected
```

`--directory "$PWD"` stores the absolute path of this folder. If you move or rename the folder, register again.

Then restart Claude Code sessions: a running session keeps its old server process. Orca workers use the same user-scope config.

**It runs the code that is checked out here.** Every new session starts `uros-mcp` from this folder, so a different branch or a broken edit here is what the next session's tools run. Keep a working commit checked out, or experiment in a worktree.

If `claude mcp list` says "Failed to connect", run the command by hand to see the error (it goes to stderr):

```bash
PERSONAL_OS_VAULT="$PERSONAL_OS_VAULT" uv run --directory "$PWD" uros-mcp
```

### Rollback to the previous server

The previous server is the TypeScript `personal-os-mcp`. Both write the same note formats, so the vault needs no repair. `PERSONAL_OS_MCP_DIR` is its checkout (built with `pnpm build`):

```bash
claude mcp remove personal-os --scope user
claude mcp add personal-os --scope user \
  -e PERSONAL_OS_VAULT="$PERSONAL_OS_VAULT" \
  -- node "$PERSONAL_OS_MCP_DIR/dist/index.js"
claude mcp list
```

## Environment

| Variable | Default | |
|---|---|---|
| `PERSONAL_OS_VAULT` | required | vault root; `~` allowed. `uros-mcp` exits with a message when it is not set |
| `UROS_BACKEND` | `vault` | storage behind the tools; only `vault` exists today |
| `PERSONAL_OS_MCP_DIR` | required for `record.sh` and `live_diff.py` | the `personal-os-mcp` checkout |

stdout carries the MCP messages only. Logs and startup errors go to stderr, prefixed `[personal-os]`. An unset or missing vault, or an unknown backend, exits with code 1 and a message.

## Develop

```bash
uv run pytest                                  # unit + compatibility tests
uv run ruff check . && uv run ruff format --check .
uv run mypy                                    # strict, src and tests
```

### Compatibility tests (`tests/parity/`)

They prove this server can replace the previous one (`personal-os-mcp`):

- `test_tool_wiring.py`: the same 26 tools, inputs and annotations as `golden/manifest.json`.
- `test_parity.py`: 7 scenarios in `scenarios/`. Each must leave the same vault, byte for byte, and give the same results as `golden/<scenario>/`. Deliberate differences are listed in the test with their reasons.

These run anywhere: the goldens are committed. They were recorded from the previous server. **Never edit them by hand**; change a scenario and re-record (needs the `personal-os-mcp` checkout with its Node dependencies):

```bash
PERSONAL_OS_MCP_DIR=/path/to/personal-os-mcp tests/parity/record.sh
```

Live read-only check on real data, on a **copy** of the vault (refuses paths inside iCloud, calls read-only tools only, verifies the copy is unchanged):

```bash
rm -rf /tmp/vault-copy && cp -R "$PERSONAL_OS_VAULT" /tmp/vault-copy
PERSONAL_OS_MCP_DIR=/path/to/personal-os-mcp uv run python tests/parity/live_diff.py /tmp/vault-copy
rm -rf /tmp/vault-copy
```

## Layout

```
src/uros_ai/
  mcp_server.py        uros-mcp: build_server, make_backend (UROS_BACKEND), stdio
  backend.py           the contract: tool input models + one Protocol per tool group
  config.py            PERSONAL_OS_VAULT
  tools/               one register_*_tools per group; run() turns results/errors into tool results
  vault_backend/       VaultBackend: the backend over the vault files
    finance/           accounts, transactions, transfers, subscriptions
    habits.py projects.py overview.py
    vault/             paths, frontmatter (round-trip YAML), store (atomic writes), settings
    lib/               dates, money (rounding, currency decimals), streaks, text
    fx/                rates to VND with fallback sources and a cache
    scaffold/          vault templates and uros-init-vault
tests/unit/            per-module tests on temp vaults
tests/parity/          compatibility tests and goldens
```

The vault rules Claude relies on (folders, note fields, how money, habits and tasks are stored) are in `vault_backend/scaffold/templates.py` and the tool descriptions in `tools/`.
