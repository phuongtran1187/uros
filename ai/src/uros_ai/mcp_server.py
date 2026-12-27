"""`uros-mcp`: the personal-os MCP server over stdio.

stdout carries the JSON-RPC messages, so this process never prints to it.
Logs and startup errors go to stderr.
"""

import logging
import os
import sys
from collections.abc import Mapping
from datetime import datetime
from importlib.metadata import version
from typing import NoReturn

from fastmcp import FastMCP

from uros_ai.backend import Backend
from uros_ai.config import resolve_vault_root
from uros_ai.tools.finance import register_finance_tools
from uros_ai.tools.habits import register_habit_tools
from uros_ai.tools.overview import register_overview_tools
from uros_ai.tools.projects import register_project_tools
from uros_ai.vault_backend import VaultBackend
from uros_ai.vault_backend.context import Ctx
from uros_ai.vault_backend.fx.rates import create_rate_to_vnd
from uros_ai.vault_backend.vault.store import Vault

SERVER_NAME = "personal-os"  # tool IDs become mcp__personal-os__<tool>
BACKENDS = ("vault",)

logger = logging.getLogger("uros_ai")


def build_server(backend: Backend) -> FastMCP:
    """The server with every tool registered. Tests connect to it in memory."""
    mcp = FastMCP(SERVER_NAME, version=version("uros-ai"))
    register_finance_tools(mcp, backend)
    register_habit_tools(mcp, backend)
    register_project_tools(mcp, backend)
    register_overview_tools(mcp, backend)
    return mcp


def _fail(message: str) -> NoReturn:
    print(f"[{SERVER_NAME}] {message}", file=sys.stderr)
    sys.exit(1)


def make_backend(env: Mapping[str, str] = os.environ) -> Backend:
    """The backend named by UROS_BACKEND (default "vault"). Exits with a message on stderr if it can't start."""
    name = env.get("UROS_BACKEND", "").strip() or "vault"
    if name not in BACKENDS:
        _fail(f'unknown UROS_BACKEND "{name}" (choose: {", ".join(BACKENDS)})')
    root = resolve_vault_root(env)
    if root is None:
        _fail("PERSONAL_OS_VAULT is not set: point it at the vault folder")
    if not root.is_dir():
        _fail(f"vault not found: {root} (set PERSONAL_OS_VAULT)")
    logger.info("vault: %s", root)
    return VaultBackend(Ctx(vault=Vault(root), rate_to_vnd=create_rate_to_vnd(), now=datetime.now))


def main() -> None:
    logging.basicConfig(level=logging.INFO, stream=sys.stderr, format=f"[{SERVER_NAME}] %(levelname)s %(message)s")
    server = build_server(make_backend())
    server.run(transport="stdio", show_banner=False)
