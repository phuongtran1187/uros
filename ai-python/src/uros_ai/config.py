"""Server settings from environment variables."""

import os
from collections.abc import Mapping
from pathlib import Path

DEFAULT_VAULT = Path.home() / "Library/Mobile Documents/iCloud~md~obsidian/Documents/Phuong OS"


def resolve_vault_root(env: Mapping[str, str] = os.environ) -> Path:
    """Vault root from PERSONAL_OS_VAULT ("~" allowed), else the iCloud default."""
    raw = env.get("PERSONAL_OS_VAULT", "").strip() or str(DEFAULT_VAULT)
    return Path(os.path.abspath(os.path.expanduser(raw)))
