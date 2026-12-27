import pytest
from helpers import MakeCtx

from uros_ai.vault_backend.context import today
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.scaffold.templates import CONFIG_NOTE
from uros_ai.vault_backend.vault.settings import load_finance_settings


async def test_reads_categories_from_the_config_note(make_ctx: MakeCtx) -> None:
    t = await make_ctx()
    settings = await load_finance_settings(t.ctx.vault)
    assert settings.expense_categories[:3] == ["Food", "Transport", "Housing"]
    assert settings.income_categories == ["Salary", "Freelance", "Bonus", "Investment", "Other"]


async def test_edits_apply_at_once_and_bad_items_are_dropped(make_ctx: MakeCtx) -> None:
    t = await make_ctx()
    (t.root / CONFIG_NOTE).write_text("---\nexpense_categories: [Cafe, '', 3, ' ']\nincome_categories: Salary\n---\n")
    settings = await load_finance_settings(t.ctx.vault)
    assert settings.expense_categories == ["Cafe"]
    assert settings.income_categories == []  # not a list


async def test_missing_config_note(make_ctx: MakeCtx) -> None:
    t = await make_ctx()
    (t.root / CONFIG_NOTE).unlink()
    with pytest.raises(
        UserError, match=r"^System/Config.md is missing. Run `uv run uros-init-vault <vault folder>` in urOS/ai"
    ):
        await load_finance_settings(t.ctx.vault)


async def test_make_ctx_clock_and_fx_stub(make_ctx: MakeCtx) -> None:
    t = await make_ctx()
    assert today(t.ctx) == "2026-11-29"
    assert (await t.ctx.rate_to_vnd("USD", "2026-11-29")).rate == 25_000
    assert (await t.ctx.rate_to_vnd("EUR", "2026-11-28")).source == "stub 2026-11-28"
    assert t.fx_calls == [("USD", "2026-11-29"), ("EUR", "2026-11-28")]
