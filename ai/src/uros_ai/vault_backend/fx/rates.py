"""Exchange rates to VND: 3 free sources tried in order, cached in memory."""

import math
from collections.abc import Awaitable, Callable
from dataclasses import dataclass

import httpx

from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.lib.money import round_half_up


@dataclass(frozen=True)
class FxQuote:
    rate: float  # VND per 1 unit of the currency
    source: str  # where the rate came from, e.g. "fawazahmed0 2026-11-29"


RateToVnd = Callable[[str, str], Awaitable[FxQuote]]

Pick = Callable[[object], object]


@dataclass(frozen=True)
class Source:
    name: str
    url: str
    pick: Pick


def _get(value: object, *keys: str) -> object:
    """value[k1][k2]... or None as soon as a level is missing or not a dict."""
    for key in keys:
        if not isinstance(value, dict):
            return None
        value = value.get(key)
    return value


def sources(cur: str, date: str) -> list[Source]:
    """Where to look, best first. `cur` is upper case ("USD"), `date` is YYYY-MM-DD."""
    c = cur.lower()

    def pick_daily(json: object) -> object:
        return _get(json, c, "vnd")

    def pick_latest(json: object) -> object:
        return _get(json, "rates", "VND") if _get(json, "result") == "success" else None

    return [
        Source(
            f"fawazahmed0 {date}",
            f"https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@{date}/v1/currencies/{c}.min.json",
            pick_daily,
        ),
        Source(f"fawazahmed0 {date}", f"https://{date}.currency-api.pages.dev/v1/currencies/{c}.min.json", pick_daily),
        Source("open.er-api latest", f"https://open.er-api.com/v6/latest/{cur}", pick_latest),
    ]


def _valid_rate(value: object) -> float | None:
    """A positive, finite number; None for anything else (missing, text, true/false, 0, NaN)."""
    if isinstance(value, bool) or not isinstance(value, int | float):
        return None
    return float(value) if math.isfinite(value) and value > 0 else None


def create_rate_to_vnd(client: httpx.AsyncClient | None = None, timeout: float = 5.0) -> RateToVnd:
    """Make the rate lookup. Pass `client` in tests; the server keeps one client for its whole life."""
    http = client or httpx.AsyncClient()
    cache: dict[str, FxQuote] = {}  # the inner function below keeps using this dict

    async def rate_to_vnd(currency: str, date: str) -> FxQuote:
        cur = currency.upper()
        if cur == "VND":
            return FxQuote(rate=1, source="base")
        key = f"{cur}@{date}"
        if key in cache:
            return cache[key]

        failures: list[str] = []
        for src in sources(cur, date):
            try:
                res = await http.get(src.url, timeout=timeout)
                if not res.is_success:
                    failures.append(f"{src.name}: HTTP {res.status_code}")
                    continue
                rate = _valid_rate(src.pick(res.json()))
            except (httpx.HTTPError, ValueError) as e:  # network error, timeout, bad JSON: next source
                failures.append(f"{src.name}: {e or type(e).__name__}")
                continue
            if rate is None:
                failures.append(f"{src.name}: no {cur}→VND rate")
                continue
            quote = FxQuote(rate=round_half_up(rate * 10_000) / 10_000, source=src.name)
            cache[key] = quote
            return quote

        raise UserError(
            f"Could not get a {cur}→VND rate for {date} ({'; '.join(failures)}). "
            f"Pass fx_rate (VND per 1 {cur}) to set it manually."
        )

    return rate_to_vnd
