# ai-python

The `personal-os` MCP server: 26 tools for money, habits, projects and tasks, over the Obsidian vault "Phuong OS". Claude Code (and Orca workers) start it over stdio.

Today it reads and writes the vault directly. The storage sits behind a backend interface, so the same tools can later call the Go API instead (`UROS_BACKEND=go`) without changing.

## Setup

Needs [uv](https://docs.astral.sh/uv/). uv installs Python 3.13 itself.

```bash
cd ~/Working/AnhPhuong/urOS/ai-python
uv sync
```

## Try it on a dev vault

Never point experiments at the real vault. Make a throwaway one:

```bash
mkdir -p ~/tmp/uros-dev-vault
uv run uros-init-vault ~/tmp/uros-dev-vault       # folders, config, templates, dashboards
PERSONAL_OS_VAULT=~/tmp/uros-dev-vault uv run uros-mcp   # waits for JSON-RPC on stdin; Ctrl-D to stop
```

## Register with Claude Code

The server name stays `personal-os`, so tool IDs (`mcp__personal-os__add_transaction`) and permission allowlists don't change. Register **one** server under that name, never two.

```bash
claude mcp remove personal-os --scope user
claude mcp add personal-os --scope user \
  -e PERSONAL_OS_VAULT="$HOME/Library/Mobile Documents/iCloud~md~obsidian/Documents/Phuong OS" \
  -- uv run --directory "$HOME/Working/AnhPhuong/urOS/ai-python" uros-mcp
claude mcp list        # personal-os: ✔ Connected
```

Then restart Claude Code sessions: a running session keeps its old server process. Orca workers use the same user-scope config.

**It runs the code that is checked out here.** Every new session starts `uros-mcp` from this folder. Switch branches or leave broken edits here, and the next session's tools use that code. Keep a working branch checked out, or stop at a commit while you experiment.

If `claude mcp list` says "Failed to connect", run the command by hand to see the error (it goes to stderr):

```bash
PERSONAL_OS_VAULT="$HOME/Library/Mobile Documents/iCloud~md~obsidian/Documents/Phuong OS" \
  uv run --directory "$HOME/Working/AnhPhuong/urOS/ai-python" uros-mcp
```

### Rollback to the previous server

Both servers write the same note formats, so the vault needs no repair.

```bash
claude mcp remove personal-os --scope user
claude mcp add personal-os --scope user \
  -e PERSONAL_OS_VAULT="$HOME/Library/Mobile Documents/iCloud~md~obsidian/Documents/Phuong OS" \
  -- node "$HOME/Working/AnhPhuong/personal-os-mcp/dist/index.js"
claude mcp list
```

## Environment

| Variable | Default | |
|---|---|---|
| `PERSONAL_OS_VAULT` | `~/Library/Mobile Documents/iCloud~md~obsidian/Documents/Phuong OS` | vault root; `~` allowed |
| `UROS_BACKEND` | `vault` | storage behind the tools; only `vault` exists today |

stdout carries the MCP messages only. Logs and startup errors go to stderr, prefixed `[personal-os]`. A missing vault or unknown backend exits with code 1 and a message.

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

The goldens are recorded from the previous server. **Never edit them by hand**; change a scenario and re-record (needs the `personal-os-mcp` checkout with its Node dependencies):

```bash
tests/parity/record.sh
```

Live read-only check on real data, on a **copy** of the vault (refuses paths inside iCloud, calls read-only tools only, verifies the copy is unchanged):

```bash
rm -rf /tmp/phuong-os-copy
cp -R "$HOME/Library/Mobile Documents/iCloud~md~obsidian/Documents/Phuong OS" /tmp/phuong-os-copy
uv run python tests/parity/live_diff.py /tmp/phuong-os-copy
rm -rf /tmp/phuong-os-copy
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
