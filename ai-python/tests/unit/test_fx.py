from collections.abc import Iterator

import httpx
import pytest
import respx

from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.fx.rates import FxQuote, create_rate_to_vnd, sources

JSDELIVR = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@2026-11-29/v1/currencies/usd.min.json"
PAGES = "https://2026-11-29.currency-api.pages.dev/v1/currencies/usd.min.json"
LATEST = "https://open.er-api.com/v6/latest/USD"


@pytest.fixture
def mock() -> Iterator[respx.MockRouter]:
    """Fake HTTP: any request without a route fails the test, so nothing reaches the network."""
    with respx.mock(assert_all_called=False) as router:
        yield router


async def test_returns_1_for_vnd_without_fetching(mock: respx.MockRouter) -> None:
    assert await create_rate_to_vnd()("VND", "2026-11-29") == FxQuote(rate=1, source="base")
    assert mock.calls.call_count == 0


async def test_uses_the_dated_primary_source_and_caches(mock: respx.MockRouter) -> None:
    url = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@2026-11-01/v1/currencies/usd.min.json"
    route = mock.get(url).respond(json={"date": "2026-11-01", "usd": {"vnd": 26_100.5}})
    rate = create_rate_to_vnd()
    assert await rate("usd", "2026-11-01") == FxQuote(rate=26_100.5, source="fawazahmed0 2026-11-01")
    await rate("USD", "2026-11-01")
    assert route.call_count == 1  # second call came from the cache


async def test_falls_back_to_mirror_then_latest(mock: respx.MockRouter) -> None:
    mock.get(JSDELIVR).mock(side_effect=httpx.ConnectTimeout("timeout"))
    mock.get(PAGES).respond(404)
    mock.get(LATEST).respond(json={"result": "success", "rates": {"VND": 26_300}})
    assert await create_rate_to_vnd()("USD", "2026-11-29") == FxQuote(rate=26_300, source="open.er-api latest")
    assert mock.calls.call_count == 3


async def test_fails_with_a_manual_override_hint_when_all_sources_fail(mock: respx.MockRouter) -> None:
    mock.get(JSDELIVR).respond(500)
    mock.get(PAGES).respond(json={"usd": {}})
    mock.get(LATEST).respond(json={"result": "error"})
    with pytest.raises(UserError) as exc:
        await create_rate_to_vnd()("USD", "2026-11-29")
    assert str(exc.value) == (
        "Could not get a USD→VND rate for 2026-11-29 (fawazahmed0 2026-11-29: HTTP 500; "
        "fawazahmed0 2026-11-29: no USD→VND rate; open.er-api latest: no USD→VND rate). "
        "Pass fx_rate (VND per 1 USD) to set it manually."
    )


@pytest.mark.parametrize("bad", ['"26300"', "true", "0", "-5", "null", "NaN", "Infinity"])
async def test_rejects_values_that_are_not_a_positive_number(mock: respx.MockRouter, bad: str) -> None:
    mock.get(JSDELIVR).respond(text=f'{{"usd": {{"vnd": {bad}}}}}')  # raw JSON text, as a server sends it
    mock.get(PAGES).respond(404)
    mock.get(LATEST).respond(404)
    with pytest.raises(UserError, match="fawazahmed0 2026-11-29: no USD→VND rate"):
        await create_rate_to_vnd()("USD", "2026-11-29")


async def test_bad_json_moves_on_to_the_next_source(mock: respx.MockRouter) -> None:
    mock.get(JSDELIVR).respond(text="<html>oops</html>")
    mock.get(PAGES).respond(json={"usd": {"vnd": 25_432.123456}})
    quote = await create_rate_to_vnd()("USD", "2026-11-29")
    assert quote == FxQuote(rate=25_432.1235, source="fawazahmed0 2026-11-29")  # 4 decimals, .5 up


async def test_uses_the_client_it_is_given(mock: respx.MockRouter) -> None:
    mock.get(JSDELIVR).respond(json={"usd": {"vnd": 25_000}})
    async with httpx.AsyncClient() as client:
        assert (await create_rate_to_vnd(client)("USD", "2026-11-29")).rate == 25_000


def test_source_urls() -> None:
    assert [s.url for s in sources("EUR", "2026-11-29")] == [
        "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@2026-11-29/v1/currencies/eur.min.json",
        "https://2026-11-29.currency-api.pages.dev/v1/currencies/eur.min.json",
        "https://open.er-api.com/v6/latest/EUR",
    ]
