from uros_ai.vault_backend.lib.streaks import Streaks, compute_streaks


def test_keeps_yesterdays_streak_while_today_is_not_done_yet() -> None:
    assert compute_streaks(["2026-11-27", "2026-11-28"], "2026-11-29") == Streaks(current=2, longest=2)


def test_includes_today_once_done_and_breaks_after_a_missed_day() -> None:
    assert compute_streaks(["2026-11-28", "2026-11-29"], "2026-11-29").current == 2
    assert compute_streaks(["2026-11-26", "2026-11-27"], "2026-11-29").current == 0


def test_longest_run_ignores_order_duplicates_and_future_dates() -> None:
    dates = [
        "2026-11-10",
        "2026-11-01",
        "2026-11-02",
        "2026-11-03",
        "2026-11-02",
        "2026-11-29",
        "2026-12-01",
    ]
    assert compute_streaks(dates, "2026-11-29") == Streaks(current=1, longest=3)


def test_crosses_month_year_and_leap_day_boundaries() -> None:
    assert compute_streaks(["2025-12-30", "2025-12-31", "2026-01-01"], "2026-01-01").current == 3
    assert compute_streaks(["2028-02-28", "2028-02-29", "2028-03-01"], "2028-03-01").current == 3
    assert compute_streaks(["2026-02-28", "2026-03-01"], "2026-03-01").current == 2


def test_is_zero_for_no_data() -> None:
    assert compute_streaks([], "2026-11-29") == Streaks(current=0, longest=0)


def test_accepts_any_iterable_such_as_a_set() -> None:
    assert compute_streaks({"2026-11-28", "2026-11-29"}, "2026-11-29") == Streaks(current=2, longest=2)
