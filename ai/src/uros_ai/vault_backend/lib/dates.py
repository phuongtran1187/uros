import calendar
import re
from datetime import date, datetime, timedelta

from uros_ai.vault_backend.errors import UserError

ISO_DATE = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}")
ISO_MONTH = re.compile(r"[0-9]{4}-[0-9]{2}")


def is_iso_date(s: str) -> bool:
    """True for a real YYYY-MM-DD date: "2024-02-29" yes, "2026-02-29" no."""
    if ISO_DATE.fullmatch(s) is None:
        return False
    try:
        date.fromisoformat(s)
    except ValueError:
        return False
    return True


def assert_iso_date(s: str, field: str = "date") -> str:
    """Return `s` if it is a real YYYY-MM-DD date, else raise UserError naming `field`."""
    if not is_iso_date(s):
        raise UserError(f'{field} must be YYYY-MM-DD, got "{s}"')
    return s


def local_date(now: datetime) -> str:
    """Local calendar date of `now` as YYYY-MM-DD (never UTC)."""
    return now.strftime("%Y-%m-%d")


def local_time_stamp(now: datetime) -> str:
    """Local time of `now` as HHMMSS, for record file names ("143005")."""
    return now.strftime("%H%M%S")


def add_days(d: str, days: int) -> str:
    """Shift a YYYY-MM-DD date by `days` (negative goes back): "2026-12-31" + 1 -> "2027-01-01"."""
    return (date.fromisoformat(d) + timedelta(days=days)).isoformat()


def days_between(from_: str, to: str) -> int:
    """Whole days from `from_` to `to`; negative when `to` is earlier."""
    return (date.fromisoformat(to) - date.fromisoformat(from_)).days


def month_range(month: str) -> tuple[str, str]:
    """First and last day of a "YYYY-MM" month: "2026-02" -> ("2026-02-01", "2026-02-28")."""
    bad = UserError(f'month must be YYYY-MM, got "{month}"')
    if not ISO_MONTH.fullmatch(month):
        raise bad
    y, m = (int(x) for x in month.split("-"))
    if y < 1 or not 1 <= m <= 12:  # "2026-13", "2026-00", "0000-01"
        raise bad
    _, last = calendar.monthrange(y, m)
    return f"{month}-01", f"{month}-{last:02d}"


def add_months(d: str, months: int, anchor_day: int | None = None) -> str:
    """Shift a date by whole months, clamping to month end: "2026-01-31" + 1 -> "2026-02-28".

    `anchor_day` is the day to aim for (a subscription's original day), so
    "2026-02-28" + 1 with anchor 31 gives "2026-03-31", not the 28th.
    """
    y, m, day = (int(x) for x in d.split("-"))
    year, m0 = divmod(y * 12 + (m - 1) + months, 12)
    month = m0 + 1
    _, last = calendar.monthrange(year, month)
    day = min(anchor_day if anchor_day is not None else day, last)
    return f"{year}-{month:02d}-{day:02d}"


def to_iso_date(value: object) -> str | None:
    """YYYY-MM-DD from a YAML value (str, date or datetime), or None if it is not a date."""
    if isinstance(value, date):
        return value.isoformat()[:10]
    if isinstance(value, str):
        s = value.strip()[:10]
        return s if is_iso_date(s) else None
    return None
