"""Finance settings the user edits in Obsidian (System/Config.md)."""

from dataclasses import dataclass

from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.scaffold.templates import CONFIG_NOTE
from uros_ai.vault_backend.vault.store import Vault


@dataclass(frozen=True)
class FinanceSettings:
    expense_categories: list[str]
    income_categories: list[str]


def _string_list(value: object) -> list[str]:
    """Keep only non-empty strings; anything that is not a list gives []."""
    if not isinstance(value, list):
        return []
    return [v for v in value if isinstance(v, str) and v.strip()]


async def load_finance_settings(vault: Vault) -> FinanceSettings:
    """Read on every call, so edits made in Obsidian apply at once."""
    if not await vault.exists(CONFIG_NOTE):
        raise UserError(f"{CONFIG_NOTE} is missing. Run `uv run uros-init-vault <vault folder>` in urOS/ai.")
    data = (await vault.read(CONFIG_NOTE)).data
    return FinanceSettings(
        expense_categories=_string_list(data.get("expense_categories")),
        income_categories=_string_list(data.get("income_categories")),
    )
