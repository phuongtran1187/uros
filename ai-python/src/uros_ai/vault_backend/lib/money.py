import math
import re

from uros_ai.vault_backend.errors import UserError

CURRENCY_CODE = re.compile(r"[A-Z]{3}")


def round_half_up(x: float) -> int:
    """Round .5 toward +infinity (2.5 -> 3, -2.5 -> -2).

    Same as JS Math.round and the Obsidian Bases `.round()`, so VND values
    match the TS server. Not Python's round() (half to even: round(2.5) == 2)
    and not Decimal ROUND_HALF_UP (away from zero: -2.5 -> -3).
    """
    return math.floor(x + 0.5)


def num(x: float) -> int | float:
    """Write whole floats as ints (25000.0 -> 25000), like JS numbers in YAML/JSON."""
    return int(x) if x.is_integer() else x


def normalize_currency(code: str) -> str:
    """Trim and uppercase a currency code; raise UserError if it is not 3 letters."""
    cur = code.strip().upper()
    if CURRENCY_CODE.fullmatch(cur) is None:
        raise UserError(f'currency must be a 3-letter ISO code, got "{code}"')
    return cur


CURRENCY_DECIMALS: dict[str, int] = {
    "AFN": 0, "ALL": 0, "BIF": 0, "CLP": 0, "COP": 0, "DJF": 0, "GNF": 0,
    "HUF": 0, "IDR": 0, "IQD": 0, "IRR": 0, "ISK": 0, "JPY": 0, "KMF": 0,
    "KPW": 0, "KRW": 0, "LAK": 0, "LBP": 0, "MGA": 0, "MMK": 0, "PKR": 0,
    "PYG": 0, "RWF": 0, "SLL": 0, "SOS": 0, "SYP": 0, "UGX": 0, "VND": 0,
    "VUV": 0, "XAF": 0, "XOF": 0, "XPF": 0, "YER": 0,
    "BHD": 3, "JOD": 3, "KWD": 3, "LYD": 3, "OMR": 3, "TND": 3,
}  # fmt: skip


def currency_decimals(currency: str) -> int:
    """Minor-unit digits for a currency (VND 0, USD 2, KWD 3). Unknown codes: 2."""
    return CURRENCY_DECIMALS.get(currency.upper(), 2)


def round_amount(amount: float, currency: str) -> int | float:
    """Round an amount to the currency's minor unit (12.499 USD -> 12.5)."""
    f = 10 ** currency_decimals(currency)
    return num(round_half_up(amount * f) / f)


def to_vnd(amount: float, fx_rate: float) -> int:
    """Same rule as the Bases formula `(amount * fx_rate).round()`."""
    return round_half_up(amount * fx_rate)
