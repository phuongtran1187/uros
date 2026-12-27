import json

import pytest
from helpers import CtxFixture, MakeCtx

from uros_ai.backend import (
    AddAccountArgs,
    AddTransactionArgs,
    FinanceSummaryArgs,
    ListAccountsArgs,
    ListTransactionsArgs,
    UpdateAccountArgs,
    UpdateTransactionArgs,
)
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.finance.service import (
    add_account,
    add_transaction,
    delete_transaction,
    finance_summary,
    list_accounts,
    list_transactions,
    update_account,
    update_transaction,
)
from uros_ai.vault_backend.results import to_json


@pytest.fixture
async def t(make_ctx: MakeCtx) -> CtxFixture:
    """A test vault with two accounts: Cash (VND) and Visa (USD, opening 100)."""
    t = await make_ctx()
    await add_account(t.ctx, AddAccountArgs(name="Cash"))
    await add_account(t.ctx, AddAccountArgs(name="Visa", currency="usd", opening_balance=100))
    return t


def tx(**kw: object) -> AddTransactionArgs:
    return AddTransactionArgs.model_validate(kw)


# ---------- accounts ----------


async def test_rejects_duplicate_accounts_case_insensitively(t: CtxFixture) -> None:
    with pytest.raises(UserError, match='^Account "cash" already exists$'):
        await add_account(t.ctx, AddAccountArgs(name="cash"))


async def test_update_account_archives_and_hides_it(t: CtxFixture) -> None:
    await update_account(t.ctx, UpdateAccountArgs(name="visa", archived=True))
    assert [a["name"] for a in await list_accounts(t.ctx, ListAccountsArgs())] == ["Cash"]
    assert len(await list_accounts(t.ctx, ListAccountsArgs(include_archived=True))) == 2
    with pytest.raises(UserError, match='^Account "Visa" is archived'):
        await add_transaction(t.ctx, tx(kind="expense", amount=1, category="Food", account="visa"))


async def test_update_account_currency_needs_an_opening_balance_in_the_new_currency(t: CtxFixture) -> None:
    with pytest.raises(UserError, match="^Visa has opening_balance 100 USD; pass opening_balance in EUR"):
        await update_account(t.ctx, UpdateAccountArgs(name="Visa", currency="eur"))
    a = await update_account(t.ctx, UpdateAccountArgs(name="Visa", currency="eur", opening_balance=92.555))
    assert (a.currency, a.opening_balance) == ("EUR", 92.56)


async def test_update_account_currency_is_refused_once_used(t: CtxFixture) -> None:
    await add_transaction(t.ctx, tx(kind="expense", amount=1, category="Food", account="Visa"))
    with pytest.raises(UserError, match=r"^Visa already has 1 transaction\(s\)/transfer\(s\) in USD"):
        await update_account(t.ctx, UpdateAccountArgs(name="Visa", currency="EUR", opening_balance=0))


# ---------- add_transaction ----------


async def test_writes_a_vnd_expense_with_canonical_category_and_account_and_no_fx_fetch(t: CtxFixture) -> None:
    r = await add_transaction(t.ctx, tx(kind="expense", amount=85_000, category="food", account="cash", memo="Ăn trưa"))
    assert (r.date, r.category, r.account, r.fx_rate, r.vnd) == ("2026-11-29", "Food", "Cash", 1, 85_000)
    assert r.path == "Finance/Transactions/2026/11/2026-11-29-143205-an-trua.md"
    assert t.fx_calls == []
    assert (t.root / r.path).read_text() == (
        "---\n"
        "date: 2026-11-29\n"
        "kind: expense\n"
        "amount: 85000\n"
        "currency: VND\n"
        "fx_rate: 1\n"
        "fx_source: base\n"
        "category: Food\n"
        'account: "[[Finance/Accounts/Cash|Cash]]"\n'
        "memo: Ăn trưa\n"
        "---\n"
    )


async def test_uses_account_currency_and_fetches_fx_for_the_transaction_date(t: CtxFixture) -> None:
    r = await add_transaction(
        t.ctx, tx(kind="expense", amount=12.499, category="Entertainment", account="Visa", date="2026-11-02")
    )
    assert (r.currency, r.amount, r.fx_rate, r.fx_source, r.vnd) == ("USD", 12.5, 25_000, "stub 2026-11-02", 312_500)
    assert t.fx_calls == [("USD", "2026-11-02")]


async def test_respects_a_manual_fx_rate(t: CtxFixture) -> None:
    r = await add_transaction(
        t.ctx, tx(kind="income", amount=10, currency="USD", category="Freelance", account="Cash", fx_rate=26_000)
    )
    assert (r.fx_source, r.vnd) == ("manual", 260_000)
    assert t.fx_calls == []


async def test_validates_category_per_kind_and_account_existence(t: CtxFixture) -> None:
    with pytest.raises(UserError, match="Valid: Salary"):
        await add_transaction(t.ctx, tx(kind="income", amount=1, category="Food", account="Cash"))
    with pytest.raises(UserError, match='^Unknown account "Momo". Valid: Cash, Visa. Create one with add_account.$'):
        await add_transaction(t.ctx, tx(kind="expense", amount=1, category="Food", account="Momo"))
    with pytest.raises(UserError, match="YYYY-MM-DD"):
        await add_transaction(t.ctx, tx(kind="expense", amount=1, category="Food", account="Cash", date="2026-13-01"))


async def test_does_not_collide_when_two_transactions_share_a_second(t: CtxFixture) -> None:
    a = await add_transaction(t.ctx, tx(kind="expense", amount=1, category="Food", account="Cash"))
    b = await add_transaction(t.ctx, tx(kind="expense", amount=2, category="Food", account="Cash"))
    assert a.path != b.path
    assert b.path.endswith("-food-2.md")


async def test_result_json_leaves_out_unset_fields(t: CtxFixture) -> None:
    r = await add_transaction(t.ctx, tx(kind="expense", amount=85_000, category="Food", account="Cash"))
    assert json.dumps(to_json(r), ensure_ascii=False) == (
        '{"path": "Finance/Transactions/2026/11/2026-11-29-143205-food.md", "date": "2026-11-29", '
        '"kind": "expense", "amount": 85000, "currency": "VND", "fx_rate": 1, "fx_source": "base", '
        '"category": "Food", "account": "Cash", "vnd": 85000}'
    )
    assert "memo: null\n" in (t.root / r.path).read_text()  # the note keeps an empty memo property


# ---------- update / delete ----------


async def test_keeps_user_edits_and_only_refetches_fx_when_currency_or_date_change(t: CtxFixture) -> None:
    r = await add_transaction(t.ctx, tx(kind="expense", amount=10, category="Food", account="Visa"))
    note = t.root / r.path
    note.write_text(note.read_text().replace("---\n", "---\nmood: happy\n", 1) + "My notes\n")

    t.fx_calls.clear()
    u1 = await update_transaction(t.ctx, UpdateTransactionArgs(path=r.path, amount=20))
    assert u1.vnd == 500_000
    assert t.fx_calls == []

    u2 = await update_transaction(t.ctx, UpdateTransactionArgs(path=r.path, date="2026-11-01", memo=""))
    assert t.fx_calls == [("USD", "2026-11-01")]
    assert u2.memo is None

    text = note.read_text()
    assert text.startswith("---\nmood: happy\n")
    assert text.endswith("---\nMy notes\n")


async def test_rejects_paths_outside_the_transactions_folder(t: CtxFixture) -> None:
    with pytest.raises(UserError, match="^Not a transaction path: System/Config.md$"):
        await update_transaction(t.ctx, UpdateTransactionArgs(path="System/Config.md", amount=1))
    with pytest.raises(UserError, match="^Not a transaction path: "):
        await delete_transaction(t.ctx, "Finance/Transactions/../Accounts/Cash.md")


# ---------- queries ----------


@pytest.fixture
async def q(t: CtxFixture) -> CtxFixture:
    """Four transactions: Nov salary, Nov food, Nov USD entertainment, Oct food."""
    for kw in [
        {"kind": "income", "amount": 20_000_000, "category": "Salary", "account": "Cash", "date": "2026-11-05"},
        {"kind": "expense", "amount": 85_000, "category": "Food", "account": "Cash", "date": "2026-11-10"},
        {"kind": "expense", "amount": 15, "category": "Entertainment", "account": "Visa", "date": "2026-11-12"},
        {"kind": "expense", "amount": 50_000, "category": "Food", "account": "Cash", "date": "2026-10-31"},
    ]:
        await add_transaction(t.ctx, tx(**kw))
    return t


async def test_summarizes_a_month_in_vnd(q: CtxFixture) -> None:
    s = await finance_summary(q.ctx, FinanceSummaryArgs(month="2026-11"))
    assert s["period"] == {"from": "2026-11-01", "to": "2026-11-30"}
    assert (s["transaction_count"], s["income_vnd"], s["expense_vnd"], s["net_vnd"]) == (
        3,
        20_000_000,
        460_000,
        19_540_000,
    )
    assert s["expense_by_category"] == [
        {"category": "Entertainment", "vnd": 375_000, "percent": 81.5},
        {"category": "Food", "vnd": 85_000, "percent": 18.5},
    ]
    assert s["by_account"] == [
        {"account": "Visa", "income_vnd": 0, "expense_vnd": 375_000, "net_vnd": -375_000},
        {"account": "Cash", "income_vnd": 20_000_000, "expense_vnd": 85_000, "net_vnd": 19_915_000},
    ]
    assert isinstance(s["top_expenses"], list) and len(s["top_expenses"]) == 2
    assert "incomplete" not in s


async def test_defaults_to_the_current_month_and_reports_incomplete_manual_notes(q: CtxFixture) -> None:
    (q.root / "Finance/Transactions/manual.md").write_text("---\ndate: 2026-11-20\nkind: expense\namount:\n---\n")
    s = await finance_summary(q.ctx, FinanceSummaryArgs())
    assert s["period"] == {"from": "2026-11-01", "to": "2026-11-30"}
    assert to_json(s["incomplete"]) == [
        {"path": "Finance/Transactions/manual.md", "reason": "missing or invalid amount"}
    ]


async def test_summary_needs_both_from_and_to(q: CtxFixture) -> None:
    with pytest.raises(UserError, match="^Pass both from and to, or month$"):
        await finance_summary(q.ctx, FinanceSummaryArgs.model_validate({"from": "2026-11-01"}))
    s = await finance_summary(q.ctx, FinanceSummaryArgs.model_validate({"from": "2026-10-01", "to": "2026-11-10"}))
    assert s["transaction_count"] == 3


async def test_lists_with_filters_newest_first(q: CtxFixture) -> None:
    r = await list_transactions(q.ctx, ListTransactionsArgs(category="food"))
    assert [t.date for t in r["transactions"]] == ["2026-11-10", "2026-10-31"]  # type: ignore[attr-defined]
    r = await list_transactions(q.ctx, ListTransactionsArgs.model_validate({"from": "2026-11-01", "limit": 1}))
    assert r["total_matched"] == 3
    assert len(r["transactions"]) == 1  # type: ignore[arg-type]


async def test_computes_balances_per_account_currency(q: CtxFixture) -> None:
    accounts = {a["name"]: a for a in await list_accounts(q.ctx, ListAccountsArgs())}
    assert accounts["Cash"]["balance"] == 20_000_000 - 85_000 - 50_000
    assert accounts["Visa"]["balance"] == 85


async def test_delete_moves_to_trash_and_drops_from_summaries(q: CtxFixture) -> None:
    r = await list_transactions(q.ctx, ListTransactionsArgs(category="Entertainment"))
    path = r["transactions"][0].path  # type: ignore[index]
    res = await delete_transaction(q.ctx, path)
    assert str(res["trashed_to"]).startswith(".trash/")
    assert (await finance_summary(q.ctx, FinanceSummaryArgs(month="2026-11")))["expense_vnd"] == 85_000
