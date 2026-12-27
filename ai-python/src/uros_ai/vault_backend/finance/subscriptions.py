"""Subscriptions: recurring expenses with a cycle and a next due date.

A subscription is a note in Finance/Subscriptions/<name>.md. A payment is a normal expense whose
`subscription` property links to it. Only record_subscription_payment moves next_due.
"""

import asyncio
from dataclasses import dataclass

from uros_ai.backend import (
    AddSubscriptionArgs,
    AddTransactionArgs,
    Cycle,
    ListSubscriptionsArgs,
    RecordSubscriptionPaymentArgs,
    UpdateSubscriptionArgs,
)
from uros_ai.vault_backend.context import Ctx, today
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.finance.common import (
    CYCLE_MONTHS,
    Incomplete,
    Subscription,
    load_subscriptions,
    resolve_account,
    resolve_category,
    resolve_subscription,
)
from uros_ai.vault_backend.finance.service import Transaction, add_transaction, load_transactions
from uros_ai.vault_backend.lib.dates import add_days, add_months, assert_iso_date, days_between
from uros_ai.vault_backend.lib.money import normalize_currency, round_amount, round_half_up
from uros_ai.vault_backend.lib.text import name_key, same_name
from uros_ai.vault_backend.results import fields_of
from uros_ai.vault_backend.scaffold.templates import FOLDERS
from uros_ai.vault_backend.vault.frontmatter import new_note, set_fields
from uros_ai.vault_backend.vault.paths import safe_file_name, wiki_link

DEFAULT_DUE_WINDOW_DAYS = 30

# ---------- cycle math ----------


def anchor_day(next_due: str, started: str | None = None) -> int:
    """The day of the month the cycle keeps.

    Normally next_due's own day. When next_due sits on a month's last day because it was clamped
    (31 Jan → 28 Feb), a larger day in `started` wins, so the next date goes back to the 31st.
    """
    day = int(next_due[8:])
    start_day = int(started[8:]) if started else 0
    at_month_end = add_days(next_due, 1).endswith("-01")
    return start_day if at_month_end and start_day > day else day


def next_due_after(next_due: str, cycle: Cycle, started: str | None = None) -> str:
    """next_due moved one cycle forward, keeping the anchor day."""
    return add_months(next_due, CYCLE_MONTHS[cycle], anchor_day(next_due, started))


# ---------- cost estimate ----------


async def _estimate(ctx: Ctx, sub: Subscription, last_paid: Transaction | None = None) -> dict[str, object]:
    """Cost per month and per year in VND.

    A non-VND subscription uses the rate of its latest payment, else today's rate. If the rate
    can't be fetched, the estimate is null with `fx_error`: the tool still answers.
    """
    rate: float = 1
    source: str | None = None
    if sub.currency != "VND":
        if last_paid is not None and last_paid.currency == sub.currency:
            rate, source = last_paid.fx_rate, f"last payment {last_paid.date}"
        else:
            try:
                quote = await ctx.rate_to_vnd(sub.currency, today(ctx))
            except UserError as e:
                return {"monthly_vnd_estimate": None, "yearly_vnd_estimate": None, "fx_error": str(e)}
            rate, source = quote.rate, quote.source
    months = CYCLE_MONTHS[sub.cycle]
    out: dict[str, object] = {
        "monthly_vnd_estimate": round_half_up(sub.amount / months * rate),
        "yearly_vnd_estimate": round_half_up(sub.amount * 12 * rate / months),
    }
    if source is not None:
        out |= {"fx_rate": rate, "fx_source": source}
    return out


# ---------- add / update ----------


async def add_subscription(ctx: Ctx, args: AddSubscriptionArgs) -> dict[str, object]:
    if args.amount <= 0:
        raise UserError("amount must be > 0")
    name = safe_file_name(args.name)
    next_due = assert_iso_date(args.next_due, "next_due")
    started = assert_iso_date(args.started, "started") if args.started else None
    account = await resolve_account(ctx, args.account)
    category = await resolve_category(ctx, "expense", args.category)
    currency = normalize_currency(args.currency if args.currency is not None else account.currency)
    amount = round_amount(args.amount, currency)
    cycle: Cycle = args.cycle or "monthly"

    subs, _ = await load_subscriptions(ctx)
    if any(same_name(s.name, name) for s in subs):
        raise UserError(f'Subscription "{name}" already exists')

    path = f"{FOLDERS.subscriptions}/{name}.md"
    await ctx.vault.create(
        path,
        new_note(
            {
                "amount": amount,
                "currency": currency,
                "cycle": cycle,
                "next_due": next_due,
                "account": wiki_link(FOLDERS.accounts, account.name),
                "category": category,
                "active": True,
                "started": started,  # None → `started: null`, so the property shows in Obsidian
                "cancelled_at": None,
            }
        ),
    )
    sub = Subscription(
        path=path,
        name=name,
        amount=amount,
        currency=currency,
        cycle=cycle,
        next_due=next_due,
        account=account.name,
        category=category,
        active=True,
        started=started,
    )
    return fields_of(sub) | await _estimate(ctx, sub)


async def update_subscription(ctx: Ctx, args: UpdateSubscriptionArgs) -> Subscription:
    """Change the given fields. No rename: payments link by name.

    active=False cancels and sets cancelled_at (default today); active=True reactivates and clears it.
    """
    sub = await resolve_subscription(ctx, args.name)
    if args.amount is not None and args.amount <= 0:
        raise UserError("amount must be > 0")
    fields: dict[str, object] = {}  # only what changes; other properties stay as they are

    currency = None if args.currency is None else normalize_currency(args.currency)
    if args.amount is not None or currency is not None:
        amount = args.amount if args.amount is not None else sub.amount
        fields["amount"] = round_amount(amount, currency or sub.currency)
    if currency is not None:
        fields["currency"] = currency
    if args.cycle is not None:
        fields["cycle"] = args.cycle
    if args.next_due is not None:
        fields["next_due"] = assert_iso_date(args.next_due, "next_due")
    if args.account is not None:
        fields["account"] = wiki_link(FOLDERS.accounts, (await resolve_account(ctx, args.account)).name)
    if args.category is not None:
        fields["category"] = await resolve_category(ctx, "expense", args.category)
    if args.started is not None:
        fields["started"] = assert_iso_date(args.started, "started")
    if args.active is not None:
        fields["active"] = args.active

    active = args.active if args.active is not None else sub.active
    if args.cancelled_at is not None:
        if active:
            raise UserError("cancelled_at only applies to a cancelled subscription; pass active: false with it")
        fields["cancelled_at"] = assert_iso_date(args.cancelled_at, "cancelled_at")
    elif args.active is False and sub.active:
        fields["cancelled_at"] = today(ctx)
    elif args.active is True and not sub.active:
        fields["cancelled_at"] = None  # written as null: cleared

    rec = await ctx.vault.read(sub.path)
    set_fields(rec.note, fields)
    await ctx.vault.write(sub.path, rec.note)
    return await resolve_subscription(ctx, sub.name)


# ---------- list / due ----------


@dataclass
class DueSubscription:
    name: str
    next_due: str
    days_until_due: int
    amount: float
    currency: str
    account: str | None = None


def _due(subs: list[Subscription], date: str, within_days: int) -> list[DueSubscription]:
    """Active subscriptions due within `within_days` of `date`, overdue ones included, soonest first."""
    due = [s for s in subs if s.active and days_between(date, s.next_due) <= within_days]
    due.sort(key=lambda s: (s.next_due, name_key(s.name)))
    return [
        DueSubscription(
            name=s.name,
            next_due=s.next_due,
            days_until_due=days_between(date, s.next_due),
            amount=s.amount,
            currency=s.currency,
            account=s.account,
        )
        for s in due
    ]


async def due_subscriptions(ctx: Ctx, within_days: int) -> list[DueSubscription]:
    """Active subscriptions due within `within_days` (overdue included), soonest first. No FX lookups."""
    subs, _ = await load_subscriptions(ctx)
    return _due(subs, today(ctx), within_days)


async def list_subscriptions(ctx: Ctx, args: ListSubscriptionsArgs) -> dict[str, object]:
    date = today(ctx)
    within_days = args.due_within_days if args.due_within_days is not None else DEFAULT_DUE_WINDOW_DAYS
    (subs, incomplete), (txs, _) = await asyncio.gather(load_subscriptions(ctx), load_transactions(ctx))

    # Payments per subscription, newest first (load_transactions sorts that way).
    payments: dict[str, list[Transaction]] = {}
    for t in txs:
        if t.subscription is None:
            continue
        sub = next((s for s in subs if same_name(s.name, t.subscription)), None)
        if sub is None:
            incomplete.append(Incomplete(path=t.path, reason=f'links to unknown subscription "{t.subscription}"'))
            continue
        payments.setdefault(sub.name, []).append(t)

    shown = [s for s in subs if args.include_cancelled or s.active]
    shown.sort(key=lambda s: (not s.active, s.next_due, name_key(s.name)))  # active first

    async def row(s: Subscription) -> dict[str, object]:
        paid = payments.get(s.name, [])
        return (
            fields_of(s)
            | ({"days_until_due": days_between(date, s.next_due)} if s.active else {})
            | await _estimate(ctx, s, paid[0] if paid else None)
            | {
                "paid_count": len(paid),
                "paid_total_vnd": sum(t.vnd for t in paid),
                "last_paid": paid[0].date if paid else None,
            }
        )

    rows = await asyncio.gather(*(row(s) for s in shown))
    active = [r for r in rows if r["active"]]
    due = _due(subs, date, within_days)
    out: dict[str, object] = {
        "date": date,
        "active_count": len(active),
        "monthly_total_vnd": sum(_int(r["monthly_vnd_estimate"]) for r in active),
        "yearly_total_vnd": sum(_int(r["yearly_vnd_estimate"]) for r in active),
        "overdue": [d for d in due if d.days_until_due < 0],
        "due_soon": [d for d in due if d.days_until_due >= 0],
        "subscriptions": rows,
    }
    if incomplete:
        out["incomplete"] = incomplete
    return out


def _int(v: object) -> int:
    """An estimate for a total: a null estimate (FX failed) counts as 0."""
    return v if isinstance(v, int) else 0


# ---------- payments ----------


async def record_subscription_payment(ctx: Ctx, args: RecordSubscriptionPaymentArgs) -> dict[str, object]:
    """Create the expense from the subscription's defaults (linked to it), then move next_due one cycle.

    next_due moves from its current value, not from the payment date. Pay several missed periods
    by recording each one.
    """
    sub = await resolve_subscription(ctx, args.name, active_only=True)
    date = assert_iso_date(args.date) if args.date else today(ctx)
    currency = sub.currency if args.currency is None else normalize_currency(args.currency)
    if currency != sub.currency and args.amount is None:
        raise UserError(f"{sub.name} is billed in {sub.currency}; pass amount together with currency {currency}.")
    account = args.account or sub.account
    if not account:
        raise UserError(f"{sub.name} has no default account; pass account.")

    warnings: list[str] = []
    txs, _ = await load_transactions(ctx)
    if any(t.date == date and same_name(t.subscription, sub.name) for t in txs):
        warnings.append(
            f"A payment for {sub.name} on {date} already exists; "
            "delete one with delete_transaction if it is a duplicate."
        )
    if date <= add_months(sub.next_due, -CYCLE_MONTHS[sub.cycle]):
        warnings.append(
            f"next_due was {sub.next_due}, a full cycle after {date}: this period may already be paid. "
            f'Check list_transactions with subscription "{sub.name}".'
        )

    transaction = await add_transaction(
        ctx,
        AddTransactionArgs(
            kind="expense",
            amount=args.amount if args.amount is not None else sub.amount,
            currency=currency,
            category=sub.category,
            account=account,
            date=date,
            memo=args.memo if args.memo is not None else f"Subscription {sub.name}",
            fx_rate=args.fx_rate,
            subscription=sub.name,
        ),
    )

    next_due = sub.next_due
    if args.advance is not False:
        next_due = next_due_after(sub.next_due, sub.cycle, sub.started)
        try:
            rec = await ctx.vault.read(sub.path)
            set_fields(rec.note, {"next_due": next_due})
            await ctx.vault.write(sub.path, rec.note)
        except (UserError, OSError, ValueError) as e:  # gone, unreadable, broken YAML, disk error
            raise UserError(
                f"Recorded {transaction.path}, but could not move next_due of {sub.name} ({e}). "
                f"Set it with update_subscription next_due {next_due}."
            ) from e

    out: dict[str, object] = {
        "transaction": transaction,
        "subscription": sub.name,
        "previous_next_due": sub.next_due,
        "next_due": next_due,
    }
    if warnings:
        out["warnings"] = warnings
    return out
