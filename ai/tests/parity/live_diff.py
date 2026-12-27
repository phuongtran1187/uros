"""Live read-only diff: run both servers on a COPY of a real vault, call only read tools, compare.

    cp -R "<your vault>" /tmp/vault-copy
    PERSONAL_OS_MCP_DIR=<personal-os-mcp checkout> uv run python tests/parity/live_diff.py /tmp/vault-copy

Both servers start over stdio, like Claude starts them. Only read-only tools are called, and the copy's
files are hashed before and after to prove nothing was written.
- A broken note's YAML parser message is compared by its prefix only (see compare.py).
- Both servers fetch live FX rates, so a rate that changed between the two runs can show up as a
  difference: run it twice if one does.
"""

import asyncio
import hashlib
import json
import os
import sys
from pathlib import Path
from typing import Any

from compare import normalized  # next to this file; a script's own folder is on sys.path
from fastmcp import Client
from fastmcp.client.transports import StdioTransport
from mcp.types import TextContent

ICLOUD = Path.home() / "Library/Mobile Documents"
CALLS: list[tuple[str, dict[str, Any]]] = [
    ("list_accounts", {"include_archived": True}),
    ("list_transactions", {"limit": 500}),
    ("finance_summary", {}),
    ("finance_summary", {"from": "2000-01-01", "to": "2099-12-31"}),
    ("list_transfers", {"limit": 500}),
    ("list_subscriptions", {"include_cancelled": True}),
    ("habit_status", {}),
    ("habit_status", {"from": "2000-01-01"}),
    ("list_projects", {}),
    ("list_tasks", {"status": "all"}),
    ("today_overview", {}),
]


def tree_hash(root: Path) -> str:
    h = hashlib.sha256()
    for p in sorted(root.rglob("*")):
        if p.is_file():
            h.update(p.relative_to(root).as_posix().encode())
            h.update(p.read_bytes())
    return h.hexdigest()


async def call_all(transport: StdioTransport) -> list[Any]:
    results = []
    async with Client(transport) as client:
        tools = {t.name: t for t in await client.list_tools()}
        for name, args in CALLS:
            annotations = tools[name].annotations
            assert annotations is not None and annotations.read_only_hint, f"{name} is not read-only"
            r = await client.call_tool(name, args, raise_on_error=False)
            [block] = r.content
            assert isinstance(block, TextContent)
            results.append(("error", block.text) if r.is_error else json.loads(block.text))
    return results


def diff(a: Any, b: Any, path: str = "") -> list[str]:
    if isinstance(a, dict) and isinstance(b, dict):
        return [
            d for k in a.keys() | b.keys() for d in diff(a.get(k, "<missing>"), b.get(k, "<missing>"), f"{path}.{k}")
        ]
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        return [d for i, (x, y) in enumerate(zip(a, b, strict=True)) for d in diff(x, y, f"{path}[{i}]")]
    return [] if a == b else [f"{path}\n    python:    {a!r}\n    reference: {b!r}"]


async def main(copy: Path) -> int:
    reference = os.environ.get("PERSONAL_OS_MCP_DIR", "").strip()
    if not reference:
        print("set PERSONAL_OS_MCP_DIR to the personal-os-mcp checkout", file=sys.stderr)
        return 2
    copy = copy.resolve()
    if copy.is_relative_to(ICLOUD.resolve()):
        print(f"refusing: {copy} is inside iCloud. Copy the vault somewhere else first.", file=sys.stderr)
        return 2
    env = {**os.environ, "PERSONAL_OS_VAULT": str(copy)}
    before = tree_hash(copy)
    ours = await call_all(StdioTransport("uv", ["run", "uros-mcp"], env=env))
    ref = await call_all(StdioTransport("node", [str(Path(reference) / "dist/index.js")], env=env))
    unchanged = tree_hash(copy) == before

    found = 0
    for (name, args), a, b in zip(CALLS, ours, ref, strict=True):
        lines = diff(normalized(a), normalized(b))
        found += bool(lines)
        print(f"{'DIFF' if lines else 'same'}  {name} {json.dumps(args)}")
        for line in lines[:20]:
            print("  ", line)
        if len(lines) > 20:
            print(f"   ... {len(lines) - 20} more")
    print(f"\n{len(CALLS) - found}/{len(CALLS)} calls identical; vault copy unchanged: {unchanged}")
    return 0 if found == 0 and unchanged else 1


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(asyncio.run(main(Path(sys.argv[1]))))
