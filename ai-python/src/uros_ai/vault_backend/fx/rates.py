"""Exchange rates to VND. Lesson 08 adds the real fetcher; these types come first."""

from collections.abc import Awaitable, Callable
from dataclasses import dataclass


@dataclass(frozen=True)
class FxQuote:
    rate: float  # VND per 1 unit of the currency
    source: str  # where the rate came from, e.g. "fawazahmed0 2026-11-29"


RateToVnd = Callable[[str, str], Awaitable[FxQuote]]
