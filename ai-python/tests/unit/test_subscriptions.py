import dataclasses
from typing import Any

import pytest
from helpers import CtxFixture, MakeCtx, as_json

from uros_ai.backend import (
    AddAccountArgs,
    AddSubscriptionArgs,
    AddTransactionArgs,
    ListSubscriptionsArgs,
    ListTransactionsArgs,
    RecordSubscriptionPaymentArgs,
    UpdateSubscriptionArgs,
    UpdateTransactionArgs,
)
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.finance import subscriptions as subs
from uros_ai.vault_backend.finance.common import name_key
from uros_ai.vault_backend.finance.service import add_account, add_transaction, list_transactions, update_transaction
from uros_ai.vault_backend.finance.subscriptions import anchor_day, due_subscriptions, next_due_after
from uros_ai.vault_backend.fx.rates import FxQuote
from uros_ai.vault_backend.lib.dates import add_months, days_between
from uros_ai.vault_backend.vault.frontmatter import Note

# Clock (helpers.FIXED_NOW): 2026-11-29.


@pytest.fixture
async def t(make_ctx: MakeCtx) -> CtxFixture:
    t = await make_ctx()
    await add_account(t.ctx, AddAccountArgs(name="Momo"))
    await add_account(t.ctx, AddAccountArgs(name="VIB Visa Credit"))
    return t


async def add(t: CtxFixture, **kw: object) -> Any:
    return as_json(await subs.add_subscription(t.ctx, AddSubscriptionArgs.model_validate(kw)))


async def update(t: CtxFixture, **kw: object) -> Any:
    return as_json(await subs.update_subscription(t.ctx, UpdateSubscriptionArgs.model_validate(kw)))


async def pay(t: CtxFixture, **kw: object) -> Any:
    return as_json(await subs.record_subscription_payment(t.ctx, RecordSubscriptionPaymentArgs.model_validate(kw)))


async def listing(t: CtxFixture, **kw: object) -> Any:
    return as_json(await subs.list_subscriptions(t.ctx, ListSubscriptionsArgs.model_validate(kw)))


async def add_fpt(t: CtxFixture) -> Any:
    return await add(
        t,
        name="FPT Play",
        amount=130_000,
        account="momo",
        category="entertainment",
        next_due="2026-12-03",
        started="2026-11-03",
    )


async def add_claude(t: CtxFixture) -> Any:
    return await add(
        t,
        name="Claude",
        amount=111.111,
        currency="usd",
        account="VIB Visa Credit",
        category="Bills",
        next_due="2026-12-03",
    )


def read(t: CtxFixture, rel: str) -> str:
    return (t.root / rel).read_text()


# ---------- date helpers ----------


def test_adds_months_with_clamping_to_the_anchor_day() -> None:
    assert add_months("2026-01-31", 1) == "2026-02-28"
    assert add_months("2026-02-28", 1, 31) == "2026-03-31"
    assert add_months("2028-01-31", 1) == "2028-02-29"
    assert add_months("2026-12-03", 1) == "2027-01-03"
    assert add_months("2026-11-15", 3) == "2027-02-15"
    assert add_months("2027-01-03", -1) == "2026-12-03"
    assert days_between("2026-11-29", "2026-12-03") == 4
    assert days_between("2026-12-03", "2026-11-29") == -4


def test_keeps_a_month_end_billing_day_across_short_months() -> None:
    started = "2025-12-31"
    feb = next_due_after("2026-01-31", "monthly", started)
    assert feb == "2026-02-28"
    assert anchor_day(feb, started) == 31  # clamped to Feb's last day, so `started` wins
    assert next_due_after(feb, "monthly", started) == "2026-03-31"
    # A billing day moved by hand (next_due not at month end) is kept as is.
    assert next_due_after("2026-02-10", "monthly", started) == "2026-03-10"
    assert next_due_after("2026-12-03", "yearly") == "2027-12-03"
    assert next_due_after("2026-12-03", "quarterly") == "2027-03-03"


def test_twelve_monthly_steps_come_back_to_the_anchor_day() -> None:
    due = "2026-01-31"
    seen = []
    for _ in range(12):
        due = next_due_after(due, "monthly", "2026-01-31")
        seen.append(due[8:])
    assert due == "2027-01-31"
    assert seen[:3] == ["28", "31", "30"]  # Feb, Mar, Apr


# ---------- add_subscription ----------


async def test_writes_the_note_with_canonical_account_and_category(t: CtxFixture) -> None:
    s = await add_fpt(t)
    assert s == {
        "path": "Finance/Subscriptions/FPT Play.md",
        "name": "FPT Play",
        "amount": 130_000,
        "currency": "VND",
        "cycle": "monthly",
        "next_due": "2026-12-03",
        "account": "Momo",
        "category": "Entertainment",
        "active": True,
        "started": "2026-11-03",
        "monthly_vnd_estimate": 130_000,
        "yearly_vnd_estimate": 1_560_000,
    }
    text = read(t, s["path"])
    assert 'account: "[[Finance/Accounts/Momo|Momo]]"' in text
    assert "next_due: 2026-12-03" in text
    assert "cancelled_at: null" in text
    assert t.fx_calls == []


async def test_rounds_foreign_amounts_and_estimates_vnd_with_todays_rate(t: CtxFixture) -> None:
    s = await add_claude(t)
    assert (s["amount"], s["currency"], s["monthly_vnd_estimate"], s["fx_rate"]) == (111.11, "USD", 2_777_750, 25_000)
    assert t.fx_calls == [("USD", "2026-11-29")]


async def test_add_rejects_duplicates_unknown_account_or_category_and_bad_dates(t: CtxFixture) -> None:
    await add_fpt(t)
    with pytest.raises(UserError, match="already exists"):
        await add_fpt(t)
    base: dict[str, object] = {
        "name": "X",
        "amount": 1,
        "account": "Momo",
        "category": "Bills",
        "next_due": "2026-12-01",
    }
    with pytest.raises(UserError, match="Unknown account"):
        await add(t, **base | {"account": "ACB"})
    with pytest.raises(UserError, match="Unknown expense category"):
        await add(t, **base | {"category": "Salary"})
    with pytest.raises(UserError, match="next_due must be YYYY-MM-DD"):
        await add(t, **base | {"next_due": "2026-13-01"})


# ---------- record_subscription_payment ----------


async def test_creates_a_linked_expense_and_moves_next_due_one_cycle(t: CtxFixture) -> None:
    await add_fpt(t)
    r = await pay(t, name="fpt play", date="2026-12-03")
    tx = r["transaction"]
    assert {k: tx[k] for k in ("kind", "amount", "currency", "account", "category", "memo", "subscription", "vnd")} == {
        "kind": "expense",
        "amount": 130_000,
        "currency": "VND",
        "account": "Momo",
        "category": "Entertainment",
        "memo": "Subscription FPT Play",
        "subscription": "FPT Play",
        "vnd": 130_000,
    }
    assert (r["previous_next_due"], r["next_due"]) == ("2026-12-03", "2027-01-03")
    assert "warnings" not in r
    assert 'subscription: "[[Finance/Subscriptions/FPT Play|FPT Play]]"' in read(t, tx["path"])
    assert "next_due: 2027-01-03" in read(t, "Finance/Subscriptions/FPT Play.md")


async def test_fetches_fx_on_the_payment_date_and_accepts_overrides(t: CtxFixture) -> None:
    await add_claude(t)
    r = await pay(t, name="Claude", date="2026-12-03")
    tx = r["transaction"]
    assert (tx["amount"], tx["currency"], tx["fx_rate"], tx["vnd"]) == (111.11, "USD", 25_000, 2_777_750)
    assert tx["account"] == "VIB Visa Credit"
    assert t.fx_calls[-1] == ("USD", "2026-12-03")

    r2 = await pay(t, name="Claude", date="2027-01-03", fx_rate=26_000, advance=False)
    assert (r2["transaction"]["fx_source"], r2["transaction"]["vnd"]) == ("manual", 2_888_860)
    assert r2["next_due"] == "2027-01-03"

    r3 = await pay(t, name="Claude", date="2027-01-04", amount=2_950_000, currency="VND")
    assert (r3["transaction"]["currency"], r3["transaction"]["vnd"]) == ("VND", 2_950_000)
    with pytest.raises(UserError, match="pass amount"):
        await pay(t, name="Claude", currency="VND")


async def test_warns_when_the_period_looks_already_paid(t: CtxFixture) -> None:
    await add_fpt(t)
    await pay(t, name="FPT Play", date="2026-12-03")
    again = await pay(t, name="FPT Play", date="2026-12-03")
    assert len(again["warnings"]) == 2  # same date again, and a full cycle before next_due
    assert again["next_due"] == "2027-02-03"


async def test_payment_rejects_cancelled_and_unknown_subscriptions(t: CtxFixture) -> None:
    await add_fpt(t)
    await update(t, name="FPT Play", active=False)
    with pytest.raises(UserError, match="is cancelled. Reactivate"):
        await pay(t, name="FPT Play")
    with pytest.raises(UserError, match='Unknown subscription "Netflix"'):
        await pay(t, name="Netflix")


async def test_payment_explains_when_next_due_cannot_be_moved(t: CtxFixture, monkeypatch: pytest.MonkeyPatch) -> None:
    await add_fpt(t)

    real_write = t.ctx.vault.write

    async def write_fails_for_subscriptions(rel: str, note: Note) -> None:
        if rel.startswith("Finance/Subscriptions/"):
            raise OSError("disk full")
        await real_write(rel, note)  # the expense itself is still written

    monkeypatch.setattr(t.ctx.vault, "write", write_fails_for_subscriptions)
    with pytest.raises(UserError, match=r"^Recorded Finance/Transactions/.*disk full.*next_due 2027-01-03\.$"):
        await pay(t, name="FPT Play", date="2026-12-03")
    assert "next_due: 2026-12-03" in read(t, "Finance/Subscriptions/FPT Play.md")  # unchanged
    assert len(list((t.root / "Finance/Transactions").rglob("*.md"))) == 1  # the payment was recorded


# ---------- update_subscription ----------


async def test_cancels_with_todays_date_reactivates_and_clears_it(t: CtxFixture) -> None:
    await add_fpt(t)
    cancelled = await update(t, name="FPT Play", active=False)
    assert (cancelled["active"], cancelled["cancelled_at"]) == (False, "2026-11-29")
    back = await update(t, name="FPT Play", active=True)
    assert back["active"] is True
    assert "cancelled_at" not in back
    assert "cancelled_at: null" in read(t, "Finance/Subscriptions/FPT Play.md")
    assert (await update(t, name="FPT Play", active=False, cancelled_at="2026-11-20"))["cancelled_at"] == "2026-11-20"


async def test_changes_price_cycle_and_due_date_and_keeps_unknown_properties(t: CtxFixture) -> None:
    await add_fpt(t)
    note = t.root / "Finance/Subscriptions/FPT Play.md"
    note.write_text(note.read_text().replace("cycle:", "plan: Max\ncycle:") + "Notes\n")
    s = await update(t, name="FPT Play", amount=1_200_000, cycle="yearly", next_due="2027-06-01")
    assert (s["amount"], s["cycle"], s["next_due"]) == (1_200_000, "yearly", "2027-06-01")
    assert "plan: Max" in note.read_text()
    assert "Notes" in note.read_text()


async def test_rejects_cancelled_at_on_an_active_subscription(t: CtxFixture) -> None:
    await add_fpt(t)
    with pytest.raises(UserError, match="pass active: false"):
        await update(t, name="FPT Play", cancelled_at="2026-11-20")


# ---------- list_subscriptions ----------


async def test_totals_active_subscriptions_in_vnd_and_summarizes_payments(t: CtxFixture) -> None:
    await add_fpt(t)
    await add_claude(t)
    await add(
        t, name="iCloud", amount=1_200_000, cycle="yearly", account="Momo", category="Bills", next_due="2027-03-01"
    )
    paid = await pay(t, name="Claude", date="2026-11-03", fx_rate=26_000)
    assert len(paid["warnings"]) == 1  # a full cycle before next_due

    lst = await listing(t)
    assert lst["active_count"] == 3
    # Claude uses its last payment's rate (26,000), not the stub's 25,000.
    assert lst["monthly_total_vnd"] == 130_000 + 2_888_860 + 100_000
    assert lst["yearly_total_vnd"] == 1_560_000 + 34_666_320 + 1_200_000
    claude = next(s for s in lst["subscriptions"] if s["name"] == "Claude")
    assert {k: claude[k] for k in ("next_due", "days_until_due", "paid_count", "paid_total_vnd", "last_paid")} == {
        "next_due": "2027-01-03",
        "days_until_due": 35,
        "paid_count": 1,
        "paid_total_vnd": 2_888_860,
        "last_paid": "2026-11-03",
    }
    assert claude["fx_source"] == "last payment 2026-11-03"
    assert [d["name"] for d in lst["due_soon"]] == ["FPT Play"]
    assert [s["name"] for s in lst["subscriptions"]] == ["FPT Play", "Claude", "iCloud"]


async def test_reports_overdue_and_hides_cancelled_from_lists_and_totals(t: CtxFixture) -> None:
    await add_fpt(t)
    await add(t, name="Old", amount=50_000, account="Momo", category="Bills", next_due="2026-11-20")
    lst = await listing(t, due_within_days=7)
    assert [(d["name"], d["days_until_due"]) for d in lst["overdue"]] == [("Old", -9)]
    assert [d["name"] for d in lst["due_soon"]] == ["FPT Play"]

    await update(t, name="Old", active=False)
    lst = await listing(t)
    assert [s["name"] for s in lst["subscriptions"]] == ["FPT Play"]
    assert (lst["monthly_total_vnd"], lst["overdue"]) == (130_000, [])
    everything = await listing(t, include_cancelled=True)
    assert [s["name"] for s in everything["subscriptions"]] == ["FPT Play", "Old"]  # cancelled last
    assert "days_until_due" not in everything["subscriptions"][1]
    assert everything["monthly_total_vnd"] == 130_000


async def test_flags_payments_linked_to_a_missing_subscription(t: CtxFixture) -> None:
    await add_fpt(t)
    tx = await add_transaction(
        t.ctx, AddTransactionArgs(kind="expense", amount=1, category="Bills", account="Momo", subscription="FPT Play")
    )
    (t.root / "Finance/Subscriptions/FPT Play.md").unlink()
    assert (await listing(t))["incomplete"] == [{"path": tx.path, "reason": 'links to unknown subscription "FPT Play"'}]


async def test_leaves_the_estimate_empty_when_fx_fails(t: CtxFixture) -> None:
    await add_account(t.ctx, AddAccountArgs(name="Wise", currency="EUR"))

    async def offline(currency: str, date: str) -> FxQuote:
        raise UserError("offline")

    t = dataclasses.replace(t, ctx=dataclasses.replace(t.ctx, rate_to_vnd=offline))  # same vault, failing FX
    s = await add(t, name="Spotify", amount=10, account="Wise", category="Entertainment", next_due="2026-12-10")
    assert (s["monthly_vnd_estimate"], s["yearly_vnd_estimate"], s["fx_error"]) == (None, None, "offline")
    assert (await listing(t))["monthly_total_vnd"] == 0


async def test_sorts_names_ignoring_case_and_accents(t: CtxFixture) -> None:
    for name in ("Zing", "Ăn vặt", "apple", "Đọc sách"):
        await add(t, name=name, amount=1, account="Momo", category="Bills", next_due="2026-12-10")
    assert [s["name"] for s in (await listing(t))["subscriptions"]] == ["Ăn vặt", "apple", "Đọc sách", "Zing"]
    assert sorted(["Zing", "Ăn"]) == ["Zing", "Ăn"]  # plain sort: by code point, "Ă" after "Z"
    assert sorted(["Zing", "Ăn"], key=name_key) == ["Ăn", "Zing"]


# ---------- the transaction link ----------


async def test_links_on_add_without_moving_next_due_filters_and_unlinks(t: CtxFixture) -> None:
    await add_fpt(t)
    tx = await add_transaction(
        t.ctx,
        AddTransactionArgs(
            kind="expense", amount=130_000, category="Entertainment", account="Momo", subscription="fpt play"
        ),
    )
    assert tx.subscription == "FPT Play"
    first = (await listing(t))["subscriptions"][0]
    assert (first["next_due"], first["paid_count"]) == ("2026-12-03", 1)
    await add_transaction(t.ctx, AddTransactionArgs(kind="expense", amount=1, category="Food", account="Momo"))

    assert (await list_transactions(t.ctx, ListTransactionsArgs(subscription="FPT PLAY")))["total_matched"] == 1
    unlinked = await update_transaction(t.ctx, UpdateTransactionArgs(path=tx.path, subscription=""))
    assert unlinked.subscription is None
    assert "subscription: null" in read(t, tx.path)
    assert (await list_transactions(t.ctx, ListTransactionsArgs(subscription="FPT Play")))["total_matched"] == 0

    relinked = await update_transaction(t.ctx, UpdateTransactionArgs(path=tx.path, subscription="FPT Play"))
    assert relinked.subscription == "FPT Play"


async def test_links_existing_transactions_to_cancelled_subscriptions(t: CtxFixture) -> None:
    await add_fpt(t)
    await update(t, name="FPT Play", active=False)
    tx = await add_transaction(
        t.ctx, AddTransactionArgs(kind="expense", amount=1, category="Entertainment", account="Momo")
    )
    linked = await update_transaction(t.ctx, UpdateTransactionArgs(path=tx.path, subscription="FPT Play"))
    assert linked.subscription == "FPT Play"  # backfill: old payments can still be linked


async def test_only_expenses_can_link(t: CtxFixture) -> None:
    await add_fpt(t)
    with pytest.raises(UserError, match="Only expenses"):
        await add_transaction(
            t.ctx,
            AddTransactionArgs(kind="income", amount=1, category="Salary", account="Momo", subscription="FPT Play"),
        )
    tx = await add_transaction(
        t.ctx, AddTransactionArgs(kind="expense", amount=1, category="Bills", account="Momo", subscription="FPT Play")
    )
    with pytest.raises(UserError, match="Only expenses"):
        await update_transaction(t.ctx, UpdateTransactionArgs(path=tx.path, kind="income", category="Salary"))
    with pytest.raises(UserError, match="Unknown subscription"):
        await update_transaction(t.ctx, UpdateTransactionArgs(path=tx.path, subscription="Netflix"))


async def test_keeps_an_untouched_link_when_its_subscription_note_is_gone(t: CtxFixture) -> None:
    await add_fpt(t)
    tx = await add_transaction(
        t.ctx, AddTransactionArgs(kind="expense", amount=1, category="Bills", account="Momo", subscription="FPT Play")
    )
    (t.root / "Finance/Subscriptions/FPT Play.md").unlink()
    assert (await update_transaction(t.ctx, UpdateTransactionArgs(path=tx.path, amount=2))).subscription == "FPT Play"


# ---------- due list (used by the daily overview) ----------


async def test_due_lists_overdue_and_due_within_3_days_not_later_or_cancelled(t: CtxFixture) -> None:
    for name, next_due in (
        ("Soon", "2026-12-02"),
        ("Late", "2026-11-28"),
        ("Later", "2026-12-03"),
        ("Gone", "2026-11-01"),
    ):
        await add(t, name=name, amount=1, account="Momo", category="Bills", next_due=next_due)
    await update(t, name="Gone", active=False)
    due = await due_subscriptions(t.ctx, 3)
    assert [(d.name, d.days_until_due) for d in due] == [("Late", -1), ("Soon", 3)]
