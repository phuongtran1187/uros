"""Comparison rules shared by the golden tests and the live diff."""

from typing import Any

PARSER_ERROR = "Invalid frontmatter:"  # a broken note's reason: compared up to here only


def normalized(value: Any) -> Any:
    """Cut YAML parser messages to their prefix: each YAML library words a syntax error its own way."""
    if isinstance(value, str) and value.startswith(PARSER_ERROR):
        return PARSER_ERROR
    if isinstance(value, dict):
        return {k: normalized(v) for k, v in value.items()}
    if isinstance(value, list):
        return [normalized(v) for v in value]
    return value
