"""Golden compatibility: each scenario must leave the same vault, byte for byte, as the reference server.

The goldens in golden/<scenario>/ were recorded from the reference server (personal-os-mcp) by
record.sh. Never edit them by hand: change the scenario and re-record.

- Vault files are compared as bytes: Obsidian, Bases and iCloud read these files.
- Results are compared as parsed JSON, and error results by their text too (YAML parser messages: prefix only).
- A difference that is a deliberate improvement is listed in ACCEPTED_* with its reason.
"""

import difflib
import json
from datetime import datetime
from pathlib import Path
from typing import Any

import pytest
from compare import normalized
from fastmcp import Client
from mcp.types import TextContent

from uros_ai.mcp_server import build_server
from uros_ai.vault_backend import VaultBackend
from uros_ai.vault_backend.context import Ctx
from uros_ai.vault_backend.fx.rates import FxQuote
from uros_ai.vault_backend.scaffold.init_vault import init_vault
from uros_ai.vault_backend.vault.store import Vault

HERE = Path(__file__).parent
SCENARIOS = sorted(p.stem for p in (HERE / "scenarios").glob("*.json"))
DEFAULT_NOW = datetime(2026, 11, 29, 14, 32, 5)  # local time, same as the recorder

# (scenario, step) → why our result differs from the golden on purpose.
ACCEPTED_RESULTS: dict[tuple[str, int], str] = {
    ("known-differences", 0): "month 2026-13 is an error here; the reference returns a period 2026-13-01..2026-13-31",
    ("known-differences", 2): "a types.json that is a list is left alone, so it is not reported as updated",
    ("known-differences", 5): "the task keeps its name A: the bad due date fails before the rename",
}
# (scenario, vault path) → why that file may differ or be missing on one side.
ACCEPTED_FILES: dict[tuple[str, str], str] = {
    ("known-differences", "Tasks/A.md"): "a failed update_task does not rename the task",
    ("known-differences", "Tasks/A2.md"): "a failed update_task does not rename the task",
}


async def fx_stub(currency: str, date: str) -> FxQuote:
    return FxQuote(rate=25_000 if currency == "USD" else 1, source=f"stub {date}")


def resolve(args: dict[str, Any], by_id: dict[str, Any]) -> dict[str, Any]:
    """Replace "$<id>.<key>" strings with that key of an earlier step's result."""
    out = {}
    for k, v in args.items():
        if isinstance(v, str) and v.startswith("$") and "." in v:
            step_id, key = v[1:].split(".", 1)
            v = by_id[step_id][key]
        out[k] = v
    return out


async def run_scenario(name: str, root: Path) -> list[dict[str, Any]]:
    """Play a scenario through the real tools (in-memory client) and return one entry per tool call."""
    steps = json.loads((HERE / "scenarios" / f"{name}.json").read_text())["steps"]
    await init_vault(root)
    clock = [DEFAULT_NOW]
    ctx = Ctx(vault=Vault(root), rate_to_vnd=fx_stub, now=lambda: clock[0])
    results: list[dict[str, Any]] = []
    by_id: dict[str, Any] = {}
    async with Client(build_server(VaultBackend(ctx))) as client:
        for i, step in enumerate(steps):
            if "now" in step:
                clock[0] = datetime.fromisoformat(step["now"])
            elif "write" in step:  # a note made by hand
                path = root / step["write"]
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(step["text"].encode())
            else:
                r = await client.call_tool(step["tool"], resolve(step["args"], by_id), raise_on_error=False)
                [block] = r.content
                assert isinstance(block, TextContent)
                result = block.text if r.is_error else json.loads(block.text)
                if not r.is_error and "id" in step:
                    by_id[step["id"]] = result
                results.append({"step": i, "tool": step["tool"], "error": r.is_error, "result": result})
    return results


def tree(root: Path) -> dict[str, bytes]:
    return {p.relative_to(root).as_posix(): p.read_bytes() for p in sorted(root.rglob("*")) if p.is_file()}


def file_diff(path: str, expected: bytes, actual: bytes) -> str:
    lines = difflib.unified_diff(
        expected.decode(errors="replace").splitlines(keepends=True),
        actual.decode(errors="replace").splitlines(keepends=True),
        f"golden/{path}",
        f"ours/{path}",
    )
    return "".join(lines)


@pytest.mark.parametrize("name", SCENARIOS)
async def test_scenario_matches_the_golden(name: str, tmp_path: Path) -> None:
    golden = HERE / "golden" / name
    ours = await run_scenario(name, tmp_path)
    ours = normalized(ours)
    expected = normalized(json.loads((golden / "results.json").read_text()))

    assert [r["step"] for r in ours] == [r["step"] for r in expected]
    for got, want in zip(ours, expected, strict=True):
        if (name, got["step"]) in ACCEPTED_RESULTS:
            assert got != want, f"step {got['step']} now matches: remove it from ACCEPTED_RESULTS"
            continue
        assert got == want, f"step {got['step']} ({got['tool']})"

    want_files, got_files = tree(golden / "vault"), tree(tmp_path)
    for path in sorted(want_files.keys() | got_files.keys()):
        if (name, path) in ACCEPTED_FILES:
            assert got_files.get(path) != want_files.get(path), f"{path} now matches: remove it from ACCEPTED_FILES"
            continue
        assert path in got_files, f"missing: {path}"
        assert path in want_files, f"extra: {path}"
        assert got_files[path] == want_files[path], file_diff(path, want_files[path], got_files[path])


def test_every_tool_is_called_by_some_scenario() -> None:
    manifest = json.loads((HERE / "golden" / "manifest.json").read_text())
    called = {
        step["tool"]
        for name in SCENARIOS
        for step in json.loads((HERE / "scenarios" / f"{name}.json").read_text())["steps"]
        if "tool" in step
    }
    assert {t["name"] for t in manifest} - called == set()
