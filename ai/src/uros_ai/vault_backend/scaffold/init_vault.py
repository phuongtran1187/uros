"""Create the vault scaffold: folders, dashboards, templates and Obsidian settings.

Safe to run again and again: it never overwrites a file, and it only adds
missing keys to .obsidian/*.json.
"""

import asyncio
import json
import os
import sys
from dataclasses import dataclass, field
from pathlib import Path

from uros_ai.config import resolve_vault_root
from uros_ai.vault_backend.scaffold.templates import FOLDERS, OBSIDIAN_CONFIG, PROPERTY_TYPES, VAULT_FILES


@dataclass
class InitResult:
    created: list[str] = field(default_factory=list)
    skipped: list[str] = field(default_factory=list)
    updated: list[str] = field(default_factory=list)


def _merge_missing(target: dict[str, object], defaults: dict[str, object]) -> bool:
    """Add keys that are absent. True when something changed."""
    missing = {k: v for k, v in defaults.items() if k not in target}
    target.update(missing)
    return bool(missing)


def _read_json(path: Path) -> dict[str, object]:
    if not path.exists():
        return {}
    data = json.loads(path.read_text(encoding="utf-8"))
    return data if isinstance(data, dict) else {}


def _init_vault(root: Path) -> InitResult:
    if not root.is_dir():
        raise FileNotFoundError(f"Vault folder not found: {root}. Create the vault in Obsidian first.")
    result = InitResult()

    for folder in FOLDERS.all():
        (root / folder).mkdir(parents=True, exist_ok=True)

    for rel, content in VAULT_FILES.items():
        path = root / rel
        if path.exists():
            result.skipped.append(rel)
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("x", encoding="utf-8", newline="") as f:  # "x": fail if it appeared meanwhile
            f.write(content)
        result.created.append(rel)

    obsidian = root / ".obsidian"
    obsidian.mkdir(exist_ok=True)
    configs = {**OBSIDIAN_CONFIG, "types.json": {}}
    for file, defaults in configs.items():
        path = obsidian / file
        data = _read_json(path)
        if file == "types.json":
            types = data.get("types")
            types = types if isinstance(types, dict) else {}
            data["types"] = types
            changed = _merge_missing(types, dict(PROPERTY_TYPES))
        else:
            changed = _merge_missing(data, defaults)
        rel = f".obsidian/{file}"
        if changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            result.updated.append(rel)
        else:
            result.skipped.append(rel)
    return result


async def init_vault(root: str | Path) -> InitResult:
    return await asyncio.to_thread(_init_vault, Path(root))


def main(argv: list[str] | None = None) -> None:
    """CLI: `uv run uros-init-vault [path]`. Without a path it uses PERSONAL_OS_VAULT."""
    args = sys.argv[1:] if argv is None else argv
    root = Path(os.path.abspath(args[0])) if args else resolve_vault_root()
    if root is None:
        print("Pass the vault folder (uros-init-vault <path>) or set PERSONAL_OS_VAULT.", file=sys.stderr)
        sys.exit(1)
    try:
        result = asyncio.run(init_vault(root))
    except (OSError, ValueError) as e:
        print(e, file=sys.stderr)
        sys.exit(1)
    print(f"Vault: {root}")
    for label, files in (("created", result.created), ("updated", result.updated), ("skipped", result.skipped)):
        for f in files:
            print(f"  {label:<8} {f}")
