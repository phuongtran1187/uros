# Code standards

Sections per language. Each section is the rules this repo follows, with the reason when it isn't obvious. Go and mobile sections are added when that code starts.

## Python (`ai-python/`)

### Tooling

- **uv** for everything: `uv sync`, `uv run <cmd>`. No `pip install`, no global Python. Python 3.13.
- **Gate:** `uv run pytest`, `uv run ruff check . && uv run ruff format --check .`, `uv run mypy` (strict, `src` and `tests`, with the `pydantic.mypy` plugin). All green before a commit.
- Line length 120. Ruff also formats Markdown code blocks, so recorded test data (`tests/parity/golden`) is excluded.

### Structure

- **The tool contract lives in `backend.py`**: one Pydantic model per tool input, one `Protocol` per tool group (`FinanceBackend`, `HabitBackend`, …), and `Backend` combining them. Field names, types, limits and descriptions are written once there.
- **Tools are thin** (`tools/*.py`): flat parameters reusing the model fields (`Annotated[str, arg(Model, "name")]`), build the model, call the backend inside `run()`. No logic.
- **Storage stays behind a backend.** `vault_backend/` is the one over the vault files. A new storage (the Go API) is a new package that fits the same protocols; tools don't change.
- **Pass dependencies in, not as globals:** `Ctx(vault, rate_to_vnd, now)`. Tests swap the clock and the FX source.
- Split a module when it reduces real complexity, not by habit. A domain is one module (`habits.py`) until it is several (`finance/`).

### Types

- Strict mypy, no `Any` in `src` except for raw YAML/JSON at the edge. Prefer shaping the API over `cast` or `type: ignore` (e.g. a typed `habit_statuses()` next to the dict-returning tool).
- Closed sets of values are `Literal[...]`, with `get_args` for the runtime list. The Literal is the single source for the schema enum.
- Records are `@dataclass`. `None` in a dataclass field means "not set" and is left out of the JSON result (`to_json`). A `None` inside a plain dict is kept as `null`.

### Errors

- **`UserError`** = a mistake Claude can fix (unknown name, bad date, wrong combination). Its message says what to do next: list the valid names, name the tool to call, show the candidates. It becomes an error result, not a crash.
- **Any other exception is a bug:** `run()` logs it with its traceback to stderr and returns its text.
- Catch the narrowest exception that can happen (`(httpx.HTTPError, ValueError)`), never bare `except`. Never swallow `CancelledError`.
- Validate everything **before the first write**, so a failing call leaves nothing half-done.

### The vault (shared with Obsidian, Bases, iCloud and phones)

- **Vault files are a byte-level contract.** YAML style, number format (`25000`, not `25000.0`), key order, file names and folders must stay exactly as they are; the compatibility tests compare them as bytes.
- **Never rewrite a file you don't own.** Edit in place with round-trip YAML (`.base`) or load-change-dump (`types.json`); if it doesn't parse, leave it alone.
- **Don't write when nothing changed.** A no-op write still syncs through iCloud and can make conflict copies.
- Writes are atomic (temp file + replace). Reads time out with a clear message (iCloud may still be downloading).
- In a frontmatter update, **a key left out is kept, `None` writes `null`**. Build the dict from the given fields only.
- Notes made by hand are normal input: accept any casing (`Doing`), numbers as text, CRLF, missing fields. A note that can't be read goes to `incomplete` with a reason instead of failing the whole call.
- Money is float + `round_half_up` (the Bases `.round()`), VND is a whole number, currency decimals follow ICU. Dates are `YYYY-MM-DD` strings in local time, never UTC.

### MCP server

- **stdout is the MCP channel.** Never `print` to it; logs go to stderr with the `[personal-os]` prefix.
- The server name is `personal-os` and the tool names and input fields are a public contract: change them only together with every client.

### Tests

- Every test uses a temp vault from the `make_ctx` fixture (scaffolded, fixed clock `2026-11-29 14:32:05`, FX stub). **No test touches the real vault.**
- Assert the exact value when it's the contract (vault bytes, JSON results), a pattern when it's prose (`match="already exists"`).
- Take expected values from a real run of the trusted code, never from a guess.
- A bug fix starts with a failing test.
- Compatibility goldens (`tests/parity/golden`) come only from the recorder; never edit them by hand.

### Comments and names

- Comments say *why*, or the rule the code follows. Docstrings say what a function does and what its inputs mean.
- No plan IDs, phase numbers, lesson numbers or audit labels in code, test names or commit messages.
- Don't describe code as a port of another codebase or language: say what it does here. Comparisons belong in plans and notes.
- Commits: conventional (`feat(ai-python): …`, `test(ai-python): …`).
