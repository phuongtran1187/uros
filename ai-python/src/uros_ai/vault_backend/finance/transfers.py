"""Money moved between own accounts (card payment, e-wallet top-up).

Transfers live outside Finance/Transactions, so they never count as income or
expense; they only move balances. Lesson 11 adds add/list/delete.
"""

from dataclasses import dataclass, field

from uros_ai.vault_backend.context import Ctx
from uros_ai.vault_backend.finance.common import Incomplete, as_number, currency_of, str_or_none
from uros_ai.vault_backend.lib.dates import to_iso_date
from uros_ai.vault_backend.scaffold.templates import FOLDERS
from uros_ai.vault_backend.vault.paths import link_target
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
