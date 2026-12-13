import pytest

from uros_ai.vault_backend.errors import UserError


def test_user_error_keeps_message() -> None:
    with pytest.raises(UserError, match="date must be YYYY-MM-DD"):
        raise UserError('date must be YYYY-MM-DD, got "2026-13-01"')


def test_user_error_is_an_exception() -> None:
    assert issubclass(UserError, Exception)
