from datetime import date, datetime

import pytest

from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.lib.dates import (
    add_days,
    add_months,
    assert_iso_date,
    days_between,
    is_iso_date,
    local_date,
    local_time_stamp,
    month_range,
    to_iso_date,
)


@pytest.mark.parametrize(
    ("s", "want"),
    [
        ("2026-11-29", True),
        ("2024-02-29", True),  # leap year
        ("2026-02-29", False),  # not a leap year
        ("2026-13-01", False),
        ("2026-1-01", False),
        ("20261129", False),
        ("2026-11-29T10:00", False),
        ("٢٠٢٦-١١-٢٩", False),  # Arabic digits: JS \d rejects them
        ("", False),
    ],
)
def test_is_iso_date(s: str, want: bool) -> None:
    assert is_iso_date(s) is want


def test_assert_iso_date_returns_value() -> None:
    assert assert_iso_date("2026-11-29") == "2026-11-29"


def test_assert_iso_date_error_text() -> None:
    with pytest.raises(UserError) as exc:
        assert_iso_date("2026-13-01", "next_due")
    assert str(exc.value) == 'next_due must be YYYY-MM-DD, got "2026-13-01"'


NOW = datetime(2026, 11, 29, 14, 32, 5)


def test_local_date() -> None:
    assert local_date(NOW) == "2026-11-29"


def test_local_time_stamp() -> None:
    assert local_time_stamp(NOW) == "143205"


def test_local_time_stamp_pads_zeros() -> None:
    assert local_time_stamp(datetime(2026, 1, 2, 3, 4, 5)) == "030405"


@pytest.mark.parametrize(
    ("d", "n", "want"),
    [
        ("2026-11-29", 1, "2026-11-30"),
        ("2026-11-30", 1, "2026-12-01"),  # month end
        ("2026-12-31", 1, "2027-01-01"),  # year end
        ("2024-02-28", 1, "2024-02-29"),  # leap day
        ("2026-03-01", -1, "2026-02-28"),  # backwards
        ("2026-11-29", -29, "2026-10-31"),  # habit history window
    ],
)
def test_add_days(d: str, n: int, want: str) -> None:
    assert add_days(d, n) == want


def test_days_between() -> None:  # ported from test/subscriptions.test.ts
    assert days_between("2026-11-29", "2026-12-03") == 4
    assert days_between("2026-12-03", "2026-11-29") == -4
    assert days_between("2026-11-29", "2026-11-29") == 0


@pytest.mark.parametrize(
    ("month", "want"),
    [
        ("2026-11", ("2026-11-01", "2026-11-30")),
        ("2026-02", ("2026-02-01", "2026-02-28")),
        ("2024-02", ("2024-02-01", "2024-02-29")),  # leap year
        ("2026-12", ("2026-12-01", "2026-12-31")),  # year end
        ("2026-13", ("2026-13-01", "2026-13-31")),  # parity with TS (JS Date rolls over)
        ("2026-00", ("2026-00-01", "2026-00-31")),  # parity with TS
    ],
)
def test_month_range(month: str, want: tuple[str, str]) -> None:
    assert month_range(month) == want


@pytest.mark.parametrize("bad", ["2026-1", "2026/11", "2026-11-01", "", "٢٠٢٦-١١"])
def test_month_range_bad_shape(bad: str) -> None:
    with pytest.raises(UserError) as exc:
        month_range(bad)
    assert str(exc.value) == f'month must be YYYY-MM, got "{bad}"'


@pytest.mark.parametrize(
    ("d", "months", "anchor", "want"),
    [
        ("2026-01-31", 1, None, "2026-02-28"),  # clamp to short month
        ("2026-02-28", 1, 31, "2026-03-31"),  # anchor brings the 31st back
        ("2028-01-31", 1, None, "2028-02-29"),  # leap year
        ("2026-12-03", 1, None, "2027-01-03"),  # year end
        ("2026-11-15", 3, None, "2027-02-15"),  # quarterly
        ("2027-01-03", -1, None, "2026-12-03"),  # backwards
    ],
)
def test_add_months(d: str, months: int, anchor: int | None, want: str) -> None:
    assert add_months(d, months, anchor) == want


@pytest.mark.parametrize(
    ("value", "want"),
    [
        ("2026-12-20", "2026-12-20"),
        ("  2026-12-20  ", "2026-12-20"),  # trimmed
        ("2026-12-20T09:30:00", "2026-12-20"),  # first 10 chars
        ("2026-02-30", None),  # not a real day
        ("soon", None),
        (date(2026, 12, 20), "2026-12-20"),
        (datetime(2026, 12, 20, 9, 30), "2026-12-20"),  # datetime is a date subclass
        (None, None),
        (20261220, None),
    ],
)
def test_to_iso_date(value: object, want: str | None) -> None:
    assert to_iso_date(value) == want
