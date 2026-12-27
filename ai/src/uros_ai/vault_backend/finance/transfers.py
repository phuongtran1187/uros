"""Money moved between own accounts (card payment, e-wallet top-up).

Transfers live in Finance/Transfers/YYYY/MM/, outside Finance/Transactions, so they never
count as income or expense; they only move balances. A credit card is a normal account:
paying it is a transfer from the bank account to the card.
"""

from dataclasses import dataclass, field

from uros_ai.backend import AddTransferArgs, ListTransfersArgs
from uros_ai.vault_backend.context import Ctx, today
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.finance.common import (
    Incomplete,
    as_number,
    currency_of,
    resolve_account,
)
from uros_ai.vault_backend.lib.dates import assert_iso_date, local_time_stamp, to_iso_date
from uros_ai.vault_backend.lib.money import round_amount
from uros_ai.vault_backend.lib.text import same_name, str_or_none
from uros_ai.vault_backend.scaffold.templates import FOLDERS
from uros_ai.vault_backend.vault.frontmatter import new_note
from uros_ai.vault_backend.vault.paths import is_note_in, link_target, slugify, wiki_link
from uros_ai.vault_backend.vault.store import VaultRecord


@dataclass
class Transfer:
    path: str
    date: str
    from_: str = field(metadata={"json": "from"})  # `from` is a Python keyword
    to: str
    amount: float
    currency: str
    to_amount: float | None = None  # received, in the destination currency; only when currencies differ
    memo: str | None = None


def to_transfer(r: VaultRecord) -> Transfer | str:
    d = r.data
    date = to_iso_date(d.get("date"))
    if date is None:
        return "missing or invalid date"
    from_, to = link_target(d.get("from_account")), link_target(d.get("to_account"))
    if from_ is None or to is None:
        return "missing from_account or to_account"
    amount = as_number(d.get("amount"))
    if amount is None or amount <= 0:
        return "missing or invalid amount"
    raw_to_amount = d.get("to_amount")
    to_amount = None if raw_to_amount is None or raw_to_amount == "" else as_number(raw_to_amount)
    if raw_to_amount not in (None, "") and (to_amount is None or to_amount <= 0):
        return "invalid to_amount"
    return Transfer(
        path=r.path,
        date=date,
        from_=from_,
        to=to,
        amount=amount,
        currency=currency_of(d.get("currency")),
        to_amount=to_amount,
        memo=str_or_none(d.get("memo")),
    )


async def load_transfers(ctx: Ctx) -> tuple[list[Transfer], list[Incomplete]]:
    """Every transfer, newest first, plus the notes that can't be used."""
    scan = await ctx.vault.scan(FOLDERS.transfers)
    transfers: list[Transfer] = []
    incomplete = list(scan.skipped)
    for r in scan.records:
        t = to_transfer(r)
        if isinstance(t, str):
            incomplete.append(Incomplete(path=r.path, reason=t))
        else:
            transfers.append(t)
    transfers.sort(key=lambda t: (t.date, t.path), reverse=True)
    return transfers, incomplete


async def add_transfer(ctx: Ctx, args: AddTransferArgs) -> Transfer:
    """`amount` is in the source account's currency. `to_amount` (what arrived) is needed only across currencies."""
    if args.amount <= 0:
        raise UserError("amount must be > 0")
    date = assert_iso_date(args.date) if args.date else today(ctx)
    src = await resolve_account(ctx, args.from_)
    dst = await resolve_account(ctx, args.to)
    if src.name == dst.name:
        raise UserError("from and to must be different accounts")

    cross_currency = src.currency != dst.currency
    if cross_currency and args.to_amount is None:
        raise UserError(
            f"{src.name} is {src.currency} but {dst.name} is {dst.currency}: "
            f"pass to_amount (how much {dst.currency} arrived)."
        )
    if not cross_currency and args.to_amount is not None:
        raise UserError(f"Both accounts are {src.currency}; to_amount is only for cross-currency transfers.")
    if args.to_amount is not None and args.to_amount <= 0:
        raise UserError("to_amount must be > 0")

    amount = round_amount(args.amount, src.currency)
    to_amount = None if args.to_amount is None else round_amount(args.to_amount, dst.currency)
    memo = str_or_none(args.memo)

    y, m, _ = date.split("-")
    slug = slugify(memo or f"{src.name} to {dst.name}") or "transfer"
    path = await ctx.vault.free_path(
        f"{FOLDERS.transfers}/{y}/{m}", f"{date}-{local_time_stamp(ctx.now())}-{slug}", "-"
    )
    fields: dict[str, object] = {
        "date": date,
        "from_account": wiki_link(FOLDERS.accounts, src.name),
        "to_account": wiki_link(FOLDERS.accounts, dst.name),
        "amount": amount,
        "currency": src.currency,
    }
    if to_amount is not None:  # same-currency transfers have no to_amount property at all
        fields["to_amount"] = to_amount
    fields["memo"] = memo
    await ctx.vault.create(path, new_note(fields))
    return Transfer(
        path=path,
        date=date,
        from_=src.name,
        to=dst.name,
        amount=amount,
        currency=src.currency,
        to_amount=to_amount,
        memo=memo,
    )


async def list_transfers(ctx: Ctx, args: ListTransfersArgs) -> dict[str, object]:
    """`from`/`to` are dates (as in list_transactions); `account` matches either side."""
    if args.from_:
        assert_iso_date(args.from_, "from")
    if args.to:
        assert_iso_date(args.to, "to")
    transfers, incomplete = await load_transfers(ctx)
    matched = [
        t
        for t in transfers
        if (not args.from_ or t.date >= args.from_)
        and (not args.to or t.date <= args.to)
        and (not args.account or same_name(t.from_, args.account) or same_name(t.to, args.account))
    ]
    out: dict[str, object] = {"total_matched": len(matched), "transfers": matched[: args.limit or 50]}
    if incomplete:
        out["incomplete"] = incomplete
    return out


async def delete_transfer(ctx: Ctx, path: str) -> dict[str, object]:
    if not is_note_in(path, FOLDERS.transfers):
        raise UserError(f"Not a transfer path: {path}")
    return {"trashed_to": await ctx.vault.trash(path)}
