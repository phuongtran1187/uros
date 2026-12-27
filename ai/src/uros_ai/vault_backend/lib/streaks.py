from collections.abc import Iterable
from dataclasses import dataclass

from uros_ai.vault_backend.lib.dates import add_days


@dataclass(frozen=True)
class Streaks:
    current: int
    longest: int


def compute_streaks(done_dates: Iterable[str], today: str) -> Streaks:
    """Streaks from the YYYY-MM-DD dates a habit was done (any order, duplicates ok).

    Dates after `today` are ignored. If today isn't done yet the current streak
    still counts up to yesterday, so it only breaks once a whole day is missed.
    """
    done = {d for d in done_dates if d <= today}

    longest = 0
    run = 0
    prev: str | None = None
    for d in sorted(done):
        run = run + 1 if prev is not None and add_days(prev, 1) == d else 1
        longest = max(longest, run)
        prev = d

    current = 0
    day = today if today in done else add_days(today, -1)
    while day in done:
        current += 1
        day = add_days(day, -1)
    return Streaks(current=current, longest=longest)
