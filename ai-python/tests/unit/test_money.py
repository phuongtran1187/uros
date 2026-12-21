import pytest

from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.lib.money import (
    currency_decimals,
    normalize_currency,
    num,
    round_amount,
    round_half_up,
    to_vnd,
)


@pytest.mark.parametrize(
    ("x", "expected"),
    [
        (0.5, 1),
        (1.5, 2),
        (2.5, 3),  # Python round() gives 2 here
        (0.4, 0),
        (-0.5, 0),
        (-2.5, -2),  # .5 goes up, toward +infinity
        (-2.6, -3),
        (312499.5, 312500),
        (1e15 + 0.5, 1_000_000_000_000_001),  # big numbers stay exact
    ],
)
def test_round_half_up(x: float, expected: int) -> None:
    result = round_half_up(x)
    assert result == expected
    assert type(result) is int


@pytest.mark.parametrize(
    ("x", "expected", "expected_type"),
    [
        (25000.0, 25000, int),
        (0.0, 0, int),
        (-3.0, -3, int),
        (12.5, 12.5, float),
        (0.1, 0.1, float),
    ],
)
def test_num(x: float, expected: float, expected_type: type) -> None:
    result = num(x)
    assert result == expected
    assert type(result) is expected_type


@pytest.mark.parametrize(
    ("code", "expected"),
    [
        ("USD", "USD"),
        ("vnd", "VND"),
        ("  eur ", "EUR"),
    ],
)
def test_normalize_currency(code: str, expected: str) -> None:
    assert normalize_currency(code) == expected


@pytest.mark.parametrize("code", ["us", " us ", "USDT", "US1", "", "U S"])
def test_normalize_currency_rejects(code: str) -> None:
    with pytest.raises(UserError) as exc:
        normalize_currency(code)
    assert str(exc.value) == f'currency must be a 3-letter ISO code, got "{code}"'


@pytest.mark.parametrize(
    ("currency", "expected"),
    [
        ("VND", 0),
        ("vnd", 0),  # Intl is case-insensitive
        ("USD", 2),
        ("EUR", 2),
        ("JPY", 0),
        ("KWD", 3),
        ("IDR", 0),  # ICU says 0, ISO 4217 says 2: we follow ICU (TS)
        ("XYZ", 2),  # unknown code
        ("12$", 2),  # garbage: TS catches the RangeError and returns 2
    ],
)
def test_currency_decimals(currency: str, expected: int) -> None:
    assert currency_decimals(currency) == expected


# Expected values come from running the TS roundAmount in Node.
@pytest.mark.parametrize(
    ("amount", "currency", "expected"),
    [
        (12.499, "USD", 12.5),
        (1.005, "USD", 1),  # 1.005 * 100 is 100.49999999999999 in float
        (2.675, "USD", 2.68),
        (0.125, "USD", 0.13),
        (25000, "USD", 25000),
        (12345.6, "VND", 12346),
        (12345.5, "VND", 12346),
        (1.2345, "KWD", 1.235),
        (-2.5, "JPY", -2),
    ],
)
def test_round_amount(amount: float, currency: str, expected: float) -> None:
    result = round_amount(amount, currency)
    assert result == expected
    assert type(result) is type(expected)


@pytest.mark.parametrize(
    ("amount", "fx_rate", "expected"),
    [
        (12.5, 25000, 312500),
        (0.5, 25001, 12501),  # 12500.5: Python round() would give 12500
        (1.1, 25400, 27940),
        (19.99, 25432.5, 508396),
    ],
)
def test_to_vnd(amount: float, fx_rate: float, expected: int) -> None:
    result = to_vnd(amount, fx_rate)
    assert result == expected
    assert type(result) is int
