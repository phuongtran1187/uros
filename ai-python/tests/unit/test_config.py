from pathlib import Path

import pytest

from uros_ai.config import DEFAULT_VAULT, resolve_vault_root


@pytest.mark.parametrize(
    ("env", "expected"),
    [
        ({}, DEFAULT_VAULT),
        ({"PERSONAL_OS_VAULT": "   "}, DEFAULT_VAULT),  # blank means "not set"
        ({"PERSONAL_OS_VAULT": "/v/My Vault"}, Path("/v/My Vault")),
        ({"PERSONAL_OS_VAULT": " /v/x/../y "}, Path("/v/y")),
        ({"PERSONAL_OS_VAULT": "~"}, Path.home()),
        ({"PERSONAL_OS_VAULT": "~/Notes"}, Path.home() / "Notes"),
    ],
)
def test_resolve_vault_root(env: dict[str, str], expected: Path) -> None:
    assert resolve_vault_root(env) == expected
