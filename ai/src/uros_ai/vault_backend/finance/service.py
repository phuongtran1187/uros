"""Accounts, transactions and the monthly summary.

One note per record: Finance/Accounts/<name>.md and
Finance/Transactions/YYYY/MM/YYYY-MM-DD-HHmmss-<slug>.md. VND is never stored:
vnd = round_half_up(amount * fx_rate), the same formula the Bases dashboard uses.
"""

import asyncio
import dataclasses
from collections.abc import Callable, Iterable
from dataclasses import dataclass

from uros_ai.backend import (
    AddAccountArgs,
    AddTransactionArgs,
    FinanceSummaryArgs,
    Kind,
    ListAccountsArgs,
    ListTransactionsArgs,
    UpdateAccountArgs,
    UpdateTransactionArgs,
)
from uros_ai.vault_backend.context import Ctx, today
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.finance.common import (
    Account,
    Incomplete,
    as_number,
    currency_of,
    load_accounts,
    match_one,
    resolve_account,
    resolve_category,
    resolve_subscription,
)
from uros_ai.vault_backend.finance.transfers import load_transfers
from uros_ai.vault_backend.fx.rates import FxQuote
from uros_ai.vault_backend.lib.dates import assert_iso_date, local_time_stamp, month_range, to_iso_date
from uros_ai.vault_backend.lib.money import normalize_currency, round_amount, round_half_up, to_vnd
from uros_ai.vault_backend.lib.text import same_name, str_or_none
from uros_ai.vault_backend.scaffold.templates import FOLDERS
from uros_ai.vault_backend.vault.frontmatter import new_note, set_fields
from uros_ai.vault_backend.vault.paths import is_note_in, link_target, safe_file_name, slugify, wiki_link
from uros_ai.vault_backend.vault.store import VaultRecord


@dataclass(kw_only=True)  # kw_only: fields with defaults may come before `vnd`
class Transaction:
    path: str
    date: str
    kind: Kind
    amount: float
    currency: str
    fx_rate: float
    fx_source: str | None = None
    category: str
    account: str | None = None
    memo: str | None = None
    subscription: str | None = None  # name of the subscription this payment belongs to
    vnd: int


# ---------- parsing ----------


def to_transaction(r: VaultRecord) -> Transaction | str:
    """The transaction in a note, or the reason it can't be used (a hand-made note may miss fields)."""
    d = r.data
    date = to_iso_date(d.get("date"))
    if date is None:
        return "missing or invalid date"
    kind = d.get("kind")
    if kind != "expense" and kind != "income":
        return "kind must be expense or income"
    amount = as_number(d.get("amount"))
    if amount is None or amount <= 0:
        return "missing or invalid amount"
    category = str_or_none(d.get("category"))
    if category is None:
        return "missing category"
    raw_fx = d.get("fx_rate")
    fx_rate = 1.0 if raw_fx is None or raw_fx == "" else as_number(raw_fx)  # like Bases: empty counts as 1
    if fx_rate is None or fx_rate <= 0:
        return "invalid fx_rate"
    return Transaction(
        path=r.path,
        date=date,
        kind=kind,
        amount=amount,
        currency=currency_of(d.get("currency")),
        fx_rate=fx_rate,
        fx_source=str_or_none(d.get("fx_source")),
        category=category,
        account=link_target(d.get("account")),
        memo=str_or_none(d.get("memo")),
        subscription=link_target(d.get("subscription")),
        vnd=to_vnd(amount, fx_rate),
    )


async def load_transactions(ctx: Ctx) -> tuple[list[Transaction], list[Incomplete]]:
    """Every usable transaction, newest first, plus the notes that can't be used."""
    scan = await ctx.vault.scan(FOLDERS.transactions)
    txs: list[Transaction] = []
    incomplete = list(scan.skipped)
    for r in scan.records:
        t = to_transaction(r)
        if isinstance(t, str):
            incomplete.append(Incomplete(path=r.path, reason=t))
        else:
            txs.append(t)
    txs.sort(key=lambda t: (t.date, t.path), reverse=True)
    return txs, incomplete


def _assert_transaction_path(path: str) -> None:
    if not is_note_in(path, FOLDERS.transactions):
        raise UserError(f"Not a transaction path: {path}")


async def _quote(ctx: Ctx, currency: str, date: str, fx_rate: float | None) -> FxQuote:
    if currency == "VND":
        return FxQuote(rate=1, source="base")
    if fx_rate is not None:
        if fx_rate <= 0:
            raise UserError("fx_rate must be > 0")
        return FxQuote(rate=fx_rate, source="manual")
    return await ctx.rate_to_vnd(currency, date)


# ---------- accounts ----------


async def add_account(ctx: Ctx, args: AddAccountArgs) -> Account:
    name = safe_file_name(args.name)
    currency = normalize_currency(args.currency if args.currency is not None else "VND")
    if any(same_name(a.name, name) for a in await load_accounts(ctx)):
        raise UserError(f'Account "{name}" already exists')
    path = f"{FOLDERS.accounts}/{name}.md"
    opening = round_amount(args.opening_balance or 0, currency)
    await ctx.vault.create(path, new_note({"currency": currency, "opening_balance": opening, "archived": False}))
    return Account(path=path, name=name, currency=currency, opening_balance=opening, archived=False)


async def list_accounts(ctx: Ctx, args: ListAccountsArgs) -> list[dict[str, object]]:
    """Balance = opening + income − expenses ± transfers. Archived accounts are hidden unless asked for."""
    accounts, (txs, _), (transfers, _) = await asyncio.gather(
        load_accounts(ctx), load_transactions(ctx), load_transfers(ctx)
    )
    out: list[dict[str, object]] = []
    for a in accounts:
        if a.archived and not args.include_archived:
            continue
        balance = a.opening_balance
        excluded = 0
        for t in txs:
            if not same_name(t.account, a.name):
                continue
            sign = 1 if t.kind == "income" else -1
            if t.currency == a.currency:
                balance += sign * t.amount
            elif a.currency == "VND":
                balance += sign * t.vnd
            else:
                excluded += 1  # e.g. a EUR expense on a USD card: no rate between them
        excluded_transfers = 0
        for tr in transfers:
            if same_name(tr.from_, a.name):
                if tr.currency == a.currency:
                    balance -= tr.amount
                else:
                    excluded_transfers += 1
            if same_name(tr.to, a.name):
                # to_amount is in the destination currency; without it the sent amount arrives as-is.
                if tr.to_amount is not None:
                    balance += tr.to_amount
                elif tr.currency == a.currency:
                    balance += tr.amount
                else:
                    excluded_transfers += 1
        row: dict[str, object] = dataclasses.asdict(a) | {"balance": round_amount(balance, a.currency)}
        if excluded:
            row["excluded_other_currency_transactions"] = excluded
        if excluded_transfers:
            row["excluded_other_currency_transfers"] = excluded_transfers
        out.append(row)
    return out


async def update_account(ctx: Ctx, args: UpdateAccountArgs) -> Account:
    """Edit an account (archived ones too). No rename: transactions link to it by name."""
    accounts = await load_accounts(ctx)
    name = match_one(
        [a.name for a in accounts], args.name, "account", "Renaming isn't supported: archive it and add a new one."
    )
    account = next(a for a in accounts if a.name == name)
    currency = account.currency if args.currency is None else normalize_currency(args.currency)

    if currency != account.currency:
        (txs, _), (transfers, _) = await asyncio.gather(load_transactions(ctx), load_transfers(ctx))
        used = sum(1 for t in txs if same_name(t.account, name)) + sum(
            1 for t in transfers if same_name(t.from_, name) or same_name(t.to, name)
        )
        if used:
            raise UserError(
                f"{name} already has {used} transaction(s)/transfer(s) in {account.currency}; changing currency "
                "would corrupt its balance. Archive it and add a new account instead."
            )
        if account.opening_balance != 0 and args.opening_balance is None:
            raise UserError(
                f"{name} has opening_balance {round_amount(account.opening_balance, account.currency)} "
                f"{account.currency}; pass opening_balance in {currency} together with the currency change."
            )

    fields: dict[str, object] = {}  # only what was given; other keys stay as they are
    if args.currency is not None:
        fields["currency"] = currency
    if args.opening_balance is not None or args.currency is not None:
        opening = args.opening_balance if args.opening_balance is not None else account.opening_balance
        fields["opening_balance"] = round_amount(opening, currency)
    if args.archived is not None:
        fields["archived"] = args.archived
    rec = await ctx.vault.read(account.path)
    set_fields(rec.note, fields)
    await ctx.vault.write(account.path, rec.note)
    return next(a for a in await load_accounts(ctx) if a.path == account.path)


# ---------- transactions ----------


async def _subscription_link(ctx: Ctx, kind: Kind, name: str | None) -> str | None:
    """Canonical subscription name for a link; only expenses can belong to a subscription."""
    if name is None or not name.strip():
        return None
    if kind != "expense":
        raise UserError("Only expenses can be linked to a subscription")
    return (await resolve_subscription(ctx, name)).name


async def add_transaction(ctx: Ctx, args: AddTransactionArgs) -> Transaction:
    if args.amount <= 0:
        raise UserError("amount must be > 0")
    date = assert_iso_date(args.date) if args.date else today(ctx)
    account = await resolve_account(ctx, args.account)
    category = await resolve_category(ctx, args.kind, args.category)
    currency = normalize_currency(args.currency if args.currency is not None else account.currency)
    amount = round_amount(args.amount, currency)
    fx = await _quote(ctx, currency, date, args.fx_rate)
    memo = str_or_none(args.memo)
    subscription = await _subscription_link(ctx, args.kind, args.subscription)

    y, m, _ = date.split("-")
    slug = slugify(memo or category) or "tx"
    path = await ctx.vault.free_path(
        f"{FOLDERS.transactions}/{y}/{m}", f"{date}-{local_time_stamp(ctx.now())}-{slug}", "-"
    )
    fields: dict[str, object] = {
        "date": date,
        "kind": args.kind,
        "amount": amount,
        "currency": currency,
        "fx_rate": fx.rate,
        "fx_source": fx.source,
        "category": category,
        "account": wiki_link(FOLDERS.accounts, account.name),
        "memo": memo,  # None is written as `memo: null`, so the property shows in Obsidian
    }
    if subscription:
        fields["subscription"] = wiki_link(FOLDERS.subscriptions, subscription)
    await ctx.vault.create(path, new_note(fields))
    return Transaction(
        path=path,
        date=date,
        kind=args.kind,
        amount=amount,
        currency=currency,
        fx_rate=fx.rate,
        fx_source=fx.source,
        category=category,
        account=account.name,
        memo=memo,
        subscription=subscription,
        vnd=to_vnd(amount, fx.rate),
    )


async def update_transaction(ctx: Ctx, args: UpdateTransactionArgs) -> Transaction:
    """Change the given fields; keep the body and unknown properties.

    FX is fetched again only when currency, date or fx_rate change. `memo: ""` clears the memo,
    `subscription: ""` removes the link.
    """
    _assert_transaction_path(args.path)
    rec = await ctx.vault.read(args.path)
    current = to_transaction(rec)
    prev = current if isinstance(current, Transaction) else None  # a broken note can be repaired

    kind = args.kind or (prev.kind if prev else None)
    if kind is None:
        raise UserError("kind is required (transaction has none)")
    date = assert_iso_date(args.date) if args.date else (prev.date if prev else None)
    if date is None:
        raise UserError("date is required (transaction has none)")
    currency = normalize_currency(args.currency or (prev.currency if prev else "VND"))
    amount_raw = args.amount if args.amount is not None else (prev.amount if prev else None)
    if amount_raw is None or amount_raw <= 0:
        raise UserError("amount must be > 0")
    amount = round_amount(amount_raw, currency)
    category_raw = args.category or (prev.category if prev else None)
    if category_raw is None:
        raise UserError("category is required (transaction has none)")
    category = await resolve_category(ctx, kind, category_raw)
    account = (await resolve_account(ctx, args.account)).name if args.account else (prev.account if prev else None)
    # An untouched link is kept as written, even if its subscription note is gone.
    if args.subscription is None and prev and prev.subscription and kind != "expense":
        raise UserError(
            f'Only expenses can be linked to a subscription; pass subscription "" to unlink {prev.subscription}'
        )
    subscription = None if args.subscription is None else await _subscription_link(ctx, kind, args.subscription)

    fx_changed = args.fx_rate is not None or prev is None or currency != prev.currency or date != prev.date
    if fx_changed:
        fx = await _quote(ctx, currency, date, args.fx_rate)
    else:
        assert prev is not None  # fx_changed is True whenever prev is None
        fx = FxQuote(rate=prev.fx_rate, source=prev.fx_source or "manual")

    fields: dict[str, object] = {
        "date": date,
        "kind": kind,
        "amount": amount,
        "currency": currency,
        "fx_rate": fx.rate,
        "fx_source": fx.source,
        "category": category,
    }
    if account:
        fields["account"] = wiki_link(FOLDERS.accounts, account)
    if args.memo is not None:
        fields["memo"] = str_or_none(args.memo)  # "" → None → `memo: null`
    if args.subscription is not None:
        fields["subscription"] = wiki_link(FOLDERS.subscriptions, subscription) if subscription else None
    set_fields(rec.note, fields)
    await ctx.vault.write(args.path, rec.note)

    updated = to_transaction(await ctx.vault.read(args.path))
    if isinstance(updated, Transaction):
        return updated
    raise RuntimeError(f"Transaction invalid after update: {updated}")  # a bug in this code, not the user's fault


async def delete_transaction(ctx: Ctx, path: str) -> dict[str, object]:
    _assert_transaction_path(path)
    return {"trashed_to": await ctx.vault.trash(path)}


def _in_range(t: Transaction, from_: str | None, to: str | None) -> bool:
    return (not from_ or t.date >= from_) and (not to or t.date <= to)


def _matches(value: str | None, wanted: str | None) -> bool:
    """No filter, or the same name in any case."""
    return not wanted or same_name(value, wanted)


async def list_transactions(ctx: Ctx, args: ListTransactionsArgs) -> dict[str, object]:
    if args.from_:
        assert_iso_date(args.from_, "from")
    if args.to:
        assert_iso_date(args.to, "to")
    txs, incomplete = await load_transactions(ctx)
    matched = [
        t
        for t in txs
        if _in_range(t, args.from_, args.to)
        and (not args.kind or t.kind == args.kind)
        and _matches(t.category, args.category)
        and _matches(t.account, args.account)
        and _matches(t.subscription, args.subscription)
    ]
    out: dict[str, object] = {"total_matched": len(matched), "transactions": matched[: args.limit or 50]}
    if incomplete:
        out["incomplete"] = incomplete
    return out


# ---------- summary ----------


def _group_sum[T](items: Iterable[T], key: Callable[[T], str], value: Callable[[T], int]) -> list[tuple[str, int]]:
    """Sum `value` per `key`, biggest first."""
    sums: dict[str, int] = {}
    for item in items:
        sums[key(item)] = sums.get(key(item), 0) + value(item)
    return sorted(sums.items(), key=lambda kv: kv[1], reverse=True)


def _share(part: int, total: int) -> float:
    """Percent with one decimal: 375000 of 460000 → 81.5."""
    return round_half_up(part / total * 1000) / 10 if total else 0


async def finance_summary(ctx: Ctx, args: FinanceSummaryArgs) -> dict[str, object]:
    if args.from_ or args.to:
        if not args.from_ or not args.to:
            raise UserError("Pass both from and to, or month")
        from_, to = assert_iso_date(args.from_, "from"), assert_iso_date(args.to, "to")
    else:
        from_, to = month_range(args.month or today(ctx)[:7])

    txs, incomplete = await load_transactions(ctx)
    in_period = [t for t in txs if _in_range(t, from_, to)]
    expenses = [t for t in in_period if t.kind == "expense"]
    incomes = [t for t in in_period if t.kind == "income"]
    expense_vnd = sum(t.vnd for t in expenses)
    income_vnd = sum(t.vnd for t in incomes)

    by_account: dict[str, dict[str, int]] = {}
    for t in in_period:
        a = by_account.setdefault(t.account or "(none)", {"income_vnd": 0, "expense_vnd": 0})
        a["income_vnd" if t.kind == "income" else "expense_vnd"] += t.vnd

    out: dict[str, object] = {
        "period": {"from": from_, "to": to},
        "transaction_count": len(in_period),
        "income_vnd": income_vnd,
        "expense_vnd": expense_vnd,
        "net_vnd": income_vnd - expense_vnd,
        "expense_by_category": [
            {"category": c, "vnd": v, "percent": _share(v, expense_vnd)}
            for c, v in _group_sum(expenses, lambda t: t.category, lambda t: t.vnd)
        ],
        "income_by_category": [
            {"category": c, "vnd": v} for c, v in _group_sum(incomes, lambda t: t.category, lambda t: t.vnd)
        ],
        "by_account": [
            {"account": name, **v, "net_vnd": v["income_vnd"] - v["expense_vnd"]} for name, v in by_account.items()
        ],
        "top_expenses": sorted(expenses, key=lambda t: t.vnd, reverse=True)[:5],
    }
    if incomplete:
        out["incomplete"] = incomplete
    return out
