"""Test helpers that tests can import (`from helpers import MakeCtx`). The fixture itself is in conftest.py."""

import tempfile
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any

from uros_ai.vault_backend.context import Ctx
from uros_ai.vault_backend.fx.rates import FxQuote, RateToVnd
from uros_ai.vault_backend.results import to_json
from uros_ai.vault_backend.scaffold.init_vault import init_vault
from uros_ai.vault_backend.vault.store import Vault

FIXED_NOW = datetime(2026, 11, 29, 14, 32, 5)


@dataclass
class CtxFixture:
    """What `make_ctx` gives a test: the Ctx, the vault folder and every FX call the stub saw."""

    ctx: Ctx
    root: Path
    fx_calls: list[tuple[str, str]] = field(default_factory=list)


MakeCtx = Callable[..., Awaitable[CtxFixture]]


def ctx_factory(tmp_path: Path) -> MakeCtx:
    """Factory: `t = await make_ctx()` → a scaffolded temp vault, a fixed clock and an FX stub.

    USD = 25,000 VND, every other currency 1. Override with `now=` or `rate_to_vnd=`.
    """

    async def make(now: datetime = FIXED_NOW, rate_to_vnd: RateToVnd | None = None) -> CtxFixture:
        root = Path(tempfile.mkdtemp(prefix="vault-", dir=tmp_path))  # a new vault per call
        await init_vault(root)
        fx_calls: list[tuple[str, str]] = []

        async def stub(currency: str, date: str) -> FxQuote:
            fx_calls.append((currency, date))
            return FxQuote(rate=25_000 if currency == "USD" else 1, source=f"stub {date}")

        ctx = Ctx(vault=Vault(root), rate_to_vnd=rate_to_vnd or stub, now=lambda: now)
        return CtxFixture(ctx=ctx, root=root, fx_calls=fx_calls)

    return make


def as_json(value: object) -> Any:
    """A service result as the tool would return it, typed Any so tests can index into it."""
    return to_json(value)
