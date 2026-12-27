"""What every service needs, passed in (not global) so tests can swap each part."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime

from uros_ai.vault_backend.fx.rates import RateToVnd
from uros_ai.vault_backend.lib.dates import local_date
from uros_ai.vault_backend.vault.store import Vault


@dataclass(frozen=True)
class Ctx:
    vault: Vault
    rate_to_vnd: RateToVnd
    now: Callable[[], datetime]  # local time; tests pass a fixed clock


def today(ctx: Ctx) -> str:
    """Today's local date as YYYY-MM-DD."""
    return local_date(ctx.now())
