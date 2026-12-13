import calendar
import re
from datetime import date, datetime, timedelta

from uros_ai.vault_backend.errors import UserError

ISO_DATE = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}")
ISO_MONTH = re.compile(r"[0-9]{4}-[0-9]{2}")


def is_iso_date(s: str) -> bool:
    if ISO_DATE.fullmatch(s) is None:
        return False
    try:
        date.fromisoformat(s)
    except ValueError:
        return False
    return True


def assert_iso_date(s: str, field: str = "date") -> str:
    if not is_iso_date(s):
        raise UserError(f'{field} must be YYYY-MM-DD, got "{s}"')
    return s


def local_date(now: datetime) -> str:
    return now.strftime("%Y-%m-%d")


def local_time_stamp(now: datetime) -> str:
    return now.strftime("%H%M%S")


def add_days(d: str, days: int) -> str:
    return (date.fromisoformat(d) + timedelta(days=days)).isoformat()


def days_between(from_: str, to: str) -> int:
    return (date.fromisoformat(to) - date.fromisoformat(from_)).days


def month_range(month: str) -> tuple[str, str]:
    if not ISO_MONTH.fullmatch(month):
        raise UserError(f'month must be YYYY-MM, got "{month}"')

    y, m = (int(x) for x in month.split("-"))
    year_add, m0 = divmod(m, 12)
    next_first = date(y + year_add, m0 + 1, 1)
    last = (next_first - timedelta(days=1)).day

    return f"{month}-01", f"{month}-{last:02d}"


def add_months(d: str, months: int, anchor_day: int | None = None) -> str:
    y, m, day = (int(x) for x in d.split("-"))
    year, m0 = divmod(y * 12 + (m - 1) + months, 12)
    month = m0 + 1
    _, last = calendar.monthrange(year, month)
    day = min(anchor_day if anchor_day is not None else day, last)
    return f"{year}-{month:02d}-{day:02d}"


def to_iso_date(value: object) -> str | None:
    if isinstance(value, date):
        return value.isoformat()[:10]
    if isinstance(value, str):
        s = value.strip()[:10]
        return s if is_iso_date(s) else None
    return None
