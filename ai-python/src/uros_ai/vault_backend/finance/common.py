"""Shared finance helpers: reading values from notes, matching names, accounts, subscriptions."""

import math
import unicodedata
from dataclasses import dataclass
from typing import get_args

from uros_ai.backend import Cycle, Kind
from uros_ai.vault_backend.context import Ctx
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.lib.dates import to_iso_date
from uros_ai.vault_backend.scaffold.templates import FOLDERS
from uros_ai.vault_backend.vault.paths import link_target
from uros_ai.vault_backend.vault.settings import load_finance_settings
from uros_ai.vault_backend.vault.store import Skipped, VaultRecord

Incomplete = Skipped  # a note that is in the folder but can't be used, and why


# ---------- reading values from (possibly hand-made) notes ----------


def str_or_none(v: object) -> str | None:
    """Trimmed text, or None for anything else (missing, blank, a number, a list)."""
    return v.strip() if isinstance(v, str) and v.strip() else None


def as_number(v: object) -> float | None:
    """A finite number from a note value: 12, 12.5 or "12.5". None for anything else (true, "", "abc")."""
    if isinstance(v, bool):
        return None
    if isinstance(v, int | float):
        n = float(v)
    elif isinstance(v, str) and v.strip():
        try:
            n = float(v)
        except ValueError:
            return None
    else:
        return None
    return n if math.isfinite(n) else None


def currency_of(v: object) -> str:
    """Currency code from a note; VND when missing."""
    return (str_or_none(v) or "VND").upper()


# ---------- matching names ----------


def same_name(a: str | None, b: str) -> bool:
    """Case-insensitive name compare; a missing name never matches."""
    return a is not None and a.lower() == b.lower()


def name_key(name: str) -> tuple[str, str]:
    """Sort key for names: ignores case and Vietnamese accents, so "Ăn" sorts with "an", before "Z"."""
    no_marks = "".join(c for c in unicodedata.normalize("NFD", name) if not unicodedata.combining(c))
    return no_marks.casefold().replace("đ", "d"), name  # đ has no accent mark to strip; name breaks ties


def match_one(options: list[str], value: str, what: str, hint: str) -> str:
    """The option that matches `value` (any case), or a UserError that lists the options."""
    for option in options:
        if same_name(option, value.strip()):
            return option
    valid = f"Valid: {', '.join(options)}." if options else "None defined yet."
    raise UserError(f'Unknown {what} "{value}". {valid} {hint}')


# ---------- accounts ----------


@dataclass
class Account:
    path: str
    name: str
    currency: str
    opening_balance: float
    archived: bool


async def load_accounts(ctx: Ctx) -> list[Account]:
    scan = await ctx.vault.scan(FOLDERS.accounts)
    return [
        Account(
            path=r.path,
            name=r.name,
            currency=currency_of(r.data.get("currency")),
            opening_balance=as_number(r.data.get("opening_balance")) or 0,
            archived=r.data.get("archived") is True,
        )
        for r in scan.records
    ]


async def resolve_account(ctx: Ctx, name: str) -> Account:
    """Active account by name (any case)."""
    accounts = await load_accounts(ctx)
    for a in accounts:
        if a.archived and same_name(a.name, name.strip()):
            raise UserError(f'Account "{a.name}" is archived. Unarchive it with update_account first.')
    active = [a for a in accounts if not a.archived]
    match = match_one([a.name for a in active], name, "account", "Create one with add_account.")
    return next(a for a in active if a.name == match)


async def resolve_category(ctx: Ctx, kind: Kind, category: str) -> str:
    settings = await load_finance_settings(ctx.vault)
    options = settings.expense_categories if kind == "expense" else settings.income_categories
    return match_one(options, category, f"{kind} category", "Add categories in System/Config.md.")


# ---------- subscriptions (loaded here because transactions link to them) ----------

CYCLES: tuple[Cycle, ...] = get_args(Cycle)
CYCLE_MONTHS: dict[Cycle, int] = {"monthly": 1, "quarterly": 3, "yearly": 12}


@dataclass
class Subscription:
    """A recurring expense; payments are transactions whose `subscription` links here."""

    path: str
    name: str
    amount: float
    currency: str
    cycle: Cycle
    next_due: str
    account: str | None
    category: str
    active: bool
    started: str | None = None
    cancelled_at: str | None = None


def _as_cycle(v: object) -> Cycle | None:
    text = (str_or_none(v) or "monthly").lower()  # an empty cycle (hand-made note) counts as monthly
    for c in CYCLES:
        if c == text:
            return c
    return None


def to_subscription(r: VaultRecord) -> Subscription | str:
    """The subscription in a note, or the reason it can't be used."""
    d = r.data
    amount = as_number(d.get("amount"))
    if amount is None or amount <= 0:
        return "missing or invalid amount"
    cycle = _as_cycle(d.get("cycle"))
    if cycle is None:
        return f"cycle must be one of {', '.join(CYCLES)}"
    next_due = to_iso_date(d.get("next_due"))
    if next_due is None:
        return "missing or invalid next_due"
    category = str_or_none(d.get("category"))
    if category is None:
        return "missing category"
    return Subscription(
        path=r.path,
        name=r.name,
        amount=amount,
        currency=currency_of(d.get("currency")),
        cycle=cycle,
        next_due=next_due,
        account=link_target(d.get("account")),
        category=category,
        active=d.get("active") is not False,
        started=to_iso_date(d.get("started")),
        cancelled_at=to_iso_date(d.get("cancelled_at")),
    )


async def load_subscriptions(ctx: Ctx) -> tuple[list[Subscription], list[Incomplete]]:
    scan = await ctx.vault.scan(FOLDERS.subscriptions)
    subs: list[Subscription] = []
    incomplete = list(scan.skipped)
    for r in scan.records:
        s = to_subscription(r)
        if isinstance(s, str):
            incomplete.append(Incomplete(path=r.path, reason=s))
        else:
            subs.append(s)
    return subs, incomplete


async def resolve_subscription(ctx: Ctx, name: str, active_only: bool = False) -> Subscription:
    """Subscription by name (any case); `active_only` rejects cancelled ones."""
    subs, _ = await load_subscriptions(ctx)
    match = match_one([s.name for s in subs], name, "subscription", "Create one with add_subscription.")
    sub = next(s for s in subs if s.name == match)
    if active_only and not sub.active:
        raise UserError(
            f'Subscription "{sub.name}" is cancelled. Reactivate it with update_subscription (active: true) first.'
        )
    return sub
