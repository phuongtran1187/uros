"""Small text helpers for values read from notes and for matching and sorting names."""

import unicodedata


def str_or_none(v: object) -> str | None:
    """Trimmed text, or None for anything else (missing, blank, a number, a list)."""
    return v.strip() if isinstance(v, str) and v.strip() else None


def same_name(a: str | None, b: str) -> bool:
    """Case-insensitive name compare; a missing name never matches."""
    return a is not None and a.lower() == b.lower()


def name_key(name: str) -> tuple[str, str]:
    """Sort key for names: ignores case and Vietnamese accents, so "Ăn" sorts with "an", before "Z"."""
    no_marks = "".join(c for c in unicodedata.normalize("NFD", name) if not unicodedata.combining(c))
    return no_marks.casefold().replace("đ", "d"), name  # đ has no accent mark to strip; name breaks ties
