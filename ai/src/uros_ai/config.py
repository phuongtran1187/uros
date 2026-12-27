"""Server settings from environment variables."""

import os
from collections.abc import Mapping
from pathlib import Path

VAULT_ENV = "PERSONAL_OS_VAULT"


def resolve_vault_root(env: Mapping[str, str] = os.environ) -> Path | None:
    """Vault root from PERSONAL_OS_VAULT ("~" allowed), or None when it is not set (blank counts as not set)."""
    raw = env.get(VAULT_ENV, "").strip()
    return Path(os.path.abspath(os.path.expanduser(raw))) if raw else None
