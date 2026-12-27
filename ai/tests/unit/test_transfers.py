import pytest
from helpers import CtxFixture, MakeCtx, as_json

from uros_ai.backend import (
    AddAccountArgs,
    AddTransactionArgs,
    AddTransferArgs,
    FinanceSummaryArgs,
    ListAccountsArgs,
    ListTransfersArgs,
    UpdateAccountArgs,
)
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.finance.common import Account
from uros_ai.vault_backend.finance.service import add_account, add_transaction, finance_summary, list_accounts
from uros_ai.vault_backend.finance.service import update_account as _update_account
from uros_ai.vault_backend.finance.transfers import add_transfer, delete_transfer, list_transfers


@pytest.fixture
async def t(make_ctx: MakeCtx) -> CtxFixture:
    """Three accounts: ACB Debit (VND, 10tr), VIB Visa Credit (VND, owes 3tr) and Wise USD."""
    t = await make_ctx()
    await add_account(t.ctx, AddAccountArgs(name="ACB Debit", opening_balance=10_000_000))
    await add_account(t.ctx, AddAccountArgs(name="VIB Visa Credit", opening_balance=-3_000_000))
    await add_account(t.ctx, AddAccountArgs(name="Wise USD", currency="USD"))
    return t


def transfer(**kw: object) -> AddTransferArgs:
    return AddTransferArgs.model_validate(kw)  # takes "from" as Claude sends it


async def update_account(t: CtxFixture, **kw: object) -> Account:
    return await _update_account(t.ctx, UpdateAccountArgs.model_validate(kw))


async def balance(t: CtxFixture, name: str) -> object:
    rows = await list_accounts(t.ctx, ListAccountsArgs(include_archived=True))
    return next(r["balance"] for r in rows if r["name"] == name)


def write(t: CtxFixture, rel: str, text: str) -> None:
    p = t.root / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text)


# ---------- add_transfer ----------


async def test_moves_money_between_accounts_without_touching_income_or_expense(t: CtxFixture) -> None:
    await add_transaction(
        t.ctx, AddTransactionArgs(kind="expense", amount=3_000_000, category="Shopping", account="VIB Visa Credit")
    )
    tr = await add_transfer(
        t.ctx, transfer(**{"from": "acb debit"}, to="vib visa credit", amount=5_000_000, memo="Trả thẻ VIB")
    )
    assert as_json(tr) == {
        "path": "Finance/Transfers/2026/11/2026-11-29-143205-tra-the-vib.md",
        "date": "2026-11-29",
        "from": "ACB Debit",
        "to": "VIB Visa Credit",
        "amount": 5_000_000,
        "currency": "VND",
        "memo": "Trả thẻ VIB",
    }
    text = (t.root / tr.path).read_text()
    assert 'from_account: "[[Finance/Accounts/ACB Debit|ACB Debit]]"' in text
    assert "to_amount" not in text

    assert await balance(t, "ACB Debit") == 5_000_000
    assert await balance(t, "VIB Visa Credit") == -1_000_000
    s = await finance_summary(t.ctx, FinanceSummaryArgs())
    assert (s["expense_vnd"], s["income_vnd"], s["transaction_count"]) == (3_000_000, 0, 1)


async def test_requires_to_amount_only_across_currencies(t: CtxFixture) -> None:
    with pytest.raises(UserError, match="pass to_amount"):
        await add_transfer(t.ctx, transfer(**{"from": "ACB Debit"}, to="Wise USD", amount=2_600_000))
    with pytest.raises(UserError, match="only for cross-currency"):
        await add_transfer(t.ctx, transfer(**{"from": "ACB Debit"}, to="VIB Visa Credit", amount=1, to_amount=1))
    await add_transfer(t.ctx, transfer(**{"from": "ACB Debit"}, to="Wise USD", amount=2_600_000, to_amount=99.999))
    assert await balance(t, "ACB Debit") == 7_400_000
    assert await balance(t, "Wise USD") == 100  # 99.999 rounded to 2 USD decimals


async def test_rejects_same_unknown_and_archived_accounts_and_bad_dates(t: CtxFixture) -> None:
    with pytest.raises(UserError, match="different"):
        await add_transfer(t.ctx, transfer(**{"from": "ACB Debit"}, to="acb debit", amount=1))
    with pytest.raises(UserError, match='Unknown account "Momo"'):
        await add_transfer(t.ctx, transfer(**{"from": "ACB Debit"}, to="Momo", amount=1))
    with pytest.raises(UserError, match="YYYY-MM-DD"):
        await add_transfer(
            t.ctx, transfer(**{"from": "ACB Debit"}, to="Wise USD", amount=1, to_amount=1, date="2026-02-30")
        )
    await update_account(t, name="VIB Visa Credit", archived=True)
    with pytest.raises(UserError, match='"VIB Visa Credit" is archived'):
        await add_transfer(t.ctx, transfer(**{"from": "ACB Debit"}, to="VIB Visa Credit", amount=1))


# ---------- list_transfers / delete_transfer ----------


async def test_filters_reports_incomplete_notes_and_deletes_to_trash(t: CtxFixture) -> None:
    await add_transfer(
        t.ctx, transfer(**{"from": "ACB Debit"}, to="VIB Visa Credit", amount=1_000_000, date="2026-11-01")
    )
    t2 = await add_transfer(
        t.ctx, transfer(**{"from": "VIB Visa Credit"}, to="ACB Debit", amount=200_000, date="2026-11-20")
    )
    write(t, "Finance/Transfers/manual.md", "---\ndate: 2026-11-21\namount: 5\n---\n")

    found = await list_transfers(t.ctx, ListTransfersArgs(account="vib visa credit"))
    assert [tr["date"] for tr in as_json(found["transfers"])] == ["2026-11-20", "2026-11-01"]
    assert as_json(found["incomplete"]) == [
        {"path": "Finance/Transfers/manual.md", "reason": "missing from_account or to_account"}
    ]
    assert (await list_transfers(t.ctx, ListTransfersArgs.model_validate({"from": "2026-11-10"})))["total_matched"] == 1

    with pytest.raises(UserError, match="Not a transfer"):
        await delete_transfer(t.ctx, "Finance/Transactions/x.md")
    with pytest.raises(UserError, match="Not a transfer"):
        await delete_transfer(t.ctx, "Finance/Transfers/../Accounts/ACB Debit.md")
    trashed = await delete_transfer(t.ctx, t2.path)
    assert str(trashed["trashed_to"]).startswith(".trash/")
    assert await balance(t, "ACB Debit") == 9_000_000


async def test_counts_a_hand_made_phone_transfer_with_plain_links(t: CtxFixture) -> None:
    write(
        t,
        "Finance/Transfers/2026/11/phone.md",
        '---\ndate: "2026-11-15"\nfrom_account: "[[ACB Debit]]"\nto_account: "[[VIB Visa Credit]]"\n'
        "amount: 500000\ncurrency: VND\nto_amount:\nmemo:\n---\n",
    )
    assert await balance(t, "ACB Debit") == 9_500_000
    assert await balance(t, "VIB Visa Credit") == -2_500_000


# ---------- update_account with transfers ----------


async def test_sets_opening_balance_archives_and_unarchives(t: CtxFixture) -> None:
    a = await update_account(t, name="acb debit", opening_balance=1_234_567.4)
    assert as_json(a)["opening_balance"] == 1_234_567
    await update_account(t, name="Wise USD", archived=True)
    assert [r["name"] for r in await list_accounts(t.ctx, ListAccountsArgs())] == ["ACB Debit", "VIB Visa Credit"]
    assert as_json(await update_account(t, name="Wise USD", archived=False))["archived"] is False


async def test_changes_currency_only_while_unused_and_keeps_user_edits(t: CtxFixture) -> None:
    note = t.root / "Finance/Accounts/Wise USD.md"
    note.write_text(note.read_text() + "Opened 2025\n")
    a = as_json(await update_account(t, name="Wise USD", currency="eur"))
    assert (a["currency"], a["opening_balance"]) == ("EUR", 0)
    assert "Opened 2025" in note.read_text()

    await add_transfer(t.ctx, transfer(**{"from": "ACB Debit"}, to="VIB Visa Credit", amount=1))
    with pytest.raises(UserError, match=r"1 transaction\(s\)/transfer\(s\)"):
        await update_account(t, name="ACB Debit", currency="USD")
    with pytest.raises(UserError, match="Renaming isn't supported"):
        await update_account(t, name="Nope")


async def test_excludes_a_cross_currency_transfer_without_to_amount(t: CtxFixture) -> None:
    write(
        t,
        "Finance/Transfers/x.md",
        '---\ndate: "2026-11-15"\nfrom_account: "[[ACB Debit]]"\nto_account: "[[Wise USD]]"\n'
        "amount: 2600000\ncurrency: VND\n---\n",
    )
    wise = next(r for r in await list_accounts(t.ctx, ListAccountsArgs()) if r["name"] == "Wise USD")
    assert (wise["balance"], wise["excluded_other_currency_transfers"]) == (0, 1)
    assert await balance(t, "ACB Debit") == 7_400_000
