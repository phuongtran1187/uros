"""Finance tools: accounts, transactions, transfers and subscriptions.

Each tool takes flat parameters, so the input schema is `{"name": ..., "currency": ...}`.
A single `args: Model` parameter would nest everything under "args".
Each parameter reuses its model field (`_f(Model, "name")`), so descriptions, limits and the
`from` alias are written once, in uros_ai.backend. The tool then builds the model and calls the backend.
"""

from typing import Annotated

from fastmcp import FastMCP
from fastmcp.tools import ToolResult
from pydantic import BaseModel
from pydantic.fields import FieldInfo

from uros_ai.backend import (
    AddAccountArgs,
    AddSubscriptionArgs,
    AddTransactionArgs,
    AddTransferArgs,
    Cycle,
    DeleteTransactionArgs,
    DeleteTransferArgs,
    FinanceBackend,
    FinanceSummaryArgs,
    Kind,
    ListAccountsArgs,
    ListSubscriptionsArgs,
    ListTransactionsArgs,
    ListTransfersArgs,
    RecordSubscriptionPaymentArgs,
    UpdateAccountArgs,
    UpdateSubscriptionArgs,
    UpdateTransactionArgs,
)
from uros_ai.tools.result import run

READ_ONLY = {"readOnlyHint": True}
DESTRUCTIVE = {"destructiveHint": True}


def _f(model: type[BaseModel], name: str) -> FieldInfo:
    """The model's field: its description, limits, alias and default go into the tool schema."""
    return model.model_fields[name]


A, LA, UA = AddAccountArgs, ListAccountsArgs, UpdateAccountArgs
AT, UT, LT, FS = AddTransactionArgs, UpdateTransactionArgs, ListTransactionsArgs, FinanceSummaryArgs
ATr, LTr = AddTransferArgs, ListTransfersArgs
AS, US, LS, RP = AddSubscriptionArgs, UpdateSubscriptionArgs, ListSubscriptionsArgs, RecordSubscriptionPaymentArgs


def register_finance_tools(mcp: FastMCP, backend: FinanceBackend) -> None:
    """Add the finance tools to `mcp`. The function name is the tool name."""

    @mcp.tool(
        description="Create a money account (cash, bank, card, e-wallet). Transactions must reference an account."
    )
    async def add_account(
        name: Annotated[str, _f(A, "name")],
        currency: Annotated[str | None, _f(A, "currency")] = None,
        opening_balance: Annotated[float | None, _f(A, "opening_balance")] = None,
    ) -> ToolResult:
        args = A(name=name, currency=currency, opening_balance=opening_balance)
        return await run(lambda: backend.add_account(args))

    @mcp.tool(
        description="List accounts with current balance (opening balance + income − expenses ± transfers). "
        "A negative credit-card balance is the amount owed. Archived accounts are hidden unless include_archived.",
        annotations=READ_ONLY,
    )
    async def list_accounts(
        include_archived: Annotated[bool | None, _f(LA, "include_archived")] = None,
    ) -> ToolResult:
        args = LA(include_archived=include_archived)
        return await run(lambda: backend.list_accounts(args))

    @mcp.tool(
        description="Edit an account: opening balance (credit card owed at start = negative), archive/unarchive, "
        "or currency (only while it has no transactions/transfers). "
        "Accounts can't be renamed: archive and add a new one.",
    )
    async def update_account(
        name: Annotated[str, _f(UA, "name")],
        opening_balance: Annotated[float | None, _f(UA, "opening_balance")] = None,
        archived: Annotated[bool | None, _f(UA, "archived")] = None,
        currency: Annotated[str | None, _f(UA, "currency")] = None,
    ) -> ToolResult:
        args = UA(name=name, opening_balance=opening_balance, archived=archived, currency=currency)
        return await run(lambda: backend.update_account(args))

    @mcp.tool(
        description="Record an expense or income. "
        "Non-VND amounts get the day's FX rate to VND fetched and stored automatically. "
        "Vietnamese shorthand: 85k = 85000, 1tr/1m = 1000000. Category must be one from System/Config.md; "
        "if unsure, call with a best guess and the error lists valid categories. "
        "Moving money between own accounts (paying a credit card, topping up Momo, 'trả thẻ', 'nạp ví') "
        "is NOT an expense: use add_transfer. "
        "For a tracked subscription prefer record_subscription_payment, which also moves its next_due; "
        "subscription here only links the expense.",
    )
    async def add_transaction(
        kind: Annotated[Kind, _f(AT, "kind")],
        amount: Annotated[float, _f(AT, "amount")],
        category: Annotated[str, _f(AT, "category")],
        account: Annotated[str, _f(AT, "account")],
        currency: Annotated[str | None, _f(AT, "currency")] = None,
        date: Annotated[str | None, _f(AT, "date")] = None,
        memo: Annotated[str | None, _f(AT, "memo")] = None,
        fx_rate: Annotated[float | None, _f(AT, "fx_rate")] = None,
        subscription: Annotated[str | None, _f(AT, "subscription")] = None,
    ) -> ToolResult:
        args = AT(
            kind=kind,
            amount=amount,
            category=category,
            account=account,
            currency=currency,
            date=date,
            memo=memo,
            fx_rate=fx_rate,
            subscription=subscription,
        )
        return await run(lambda: backend.add_transaction(args))

    @mcp.tool(
        description="Change fields of a transaction (path from add/list). "
        "Only given fields change; notes and extra properties are kept. "
        "Changing currency or date re-fetches the FX rate unless fx_rate is given. "
        "Pass memo '' to clear it, subscription '' to unlink.",
    )
    async def update_transaction(
        path: Annotated[str, _f(UT, "path")],
        kind: Annotated[Kind | None, _f(UT, "kind")] = None,
        amount: Annotated[float | None, _f(UT, "amount")] = None,
        category: Annotated[str | None, _f(UT, "category")] = None,
        account: Annotated[str | None, _f(UT, "account")] = None,
        currency: Annotated[str | None, _f(UT, "currency")] = None,
        date: Annotated[str | None, _f(UT, "date")] = None,
        memo: Annotated[str | None, _f(UT, "memo")] = None,
        fx_rate: Annotated[float | None, _f(UT, "fx_rate")] = None,
        subscription: Annotated[str | None, _f(UT, "subscription")] = None,
    ) -> ToolResult:
        args = UT(
            path=path,
            kind=kind,
            amount=amount,
            category=category,
            account=account,
            currency=currency,
            date=date,
            memo=memo,
            fx_rate=fx_rate,
            subscription=subscription,
        )
        return await run(lambda: backend.update_transaction(args))

    @mcp.tool(
        description="Move a transaction to the vault's .trash folder (recoverable).",
        annotations=DESTRUCTIVE,
    )
    async def delete_transaction(path: Annotated[str, _f(DeleteTransactionArgs, "path")]) -> ToolResult:
        args = DeleteTransactionArgs(path=path)
        return await run(lambda: backend.delete_transaction(args))

    @mcp.tool(
        description="List transactions, newest first, with VND value. Filters are optional and combine with AND.",
        annotations=READ_ONLY,
    )
    async def list_transactions(
        from_: Annotated[str | None, _f(LT, "from_")] = None,
        to: Annotated[str | None, _f(LT, "to")] = None,
        kind: Annotated[Kind | None, _f(LT, "kind")] = None,
        category: Annotated[str | None, _f(LT, "category")] = None,
        account: Annotated[str | None, _f(LT, "account")] = None,
        subscription: Annotated[str | None, _f(LT, "subscription")] = None,
        limit: Annotated[int | None, _f(LT, "limit")] = None,
    ) -> ToolResult:
        args = LT(
            from_=from_,
            to=to,
            kind=kind,
            category=category,
            account=account,
            subscription=subscription,
            limit=limit,
        )
        return await run(lambda: backend.list_transactions(args))

    @mcp.tool(
        description="Income, expenses and net in VND for a month (default: current) or a from/to range, "
        "broken down by category and account, plus the top 5 expenses.",
        annotations=READ_ONLY,
    )
    async def finance_summary(
        month: Annotated[str | None, _f(FS, "month")] = None,
        from_: Annotated[str | None, _f(FS, "from_")] = None,
        to: Annotated[str | None, _f(FS, "to")] = None,
    ) -> ToolResult:
        args = FS(month=month, from_=from_, to=to)
        return await run(lambda: backend.finance_summary(args))

    # ---------- transfers ----------

    @mcp.tool(
        description="Move money between own accounts: credit-card payment ('trả thẻ VIB 2tr từ ACB'), "
        "e-wallet top-up ('nạp Momo 500k'), cash withdrawal. Changes both balances; never counted as income or "
        "expense. Amount is in the source account currency; if the accounts' currencies differ, "
        "pass to_amount (amount received).",
    )
    async def add_transfer(
        from_: Annotated[str, _f(ATr, "from_")],
        to: Annotated[str, _f(ATr, "to")],
        amount: Annotated[float, _f(ATr, "amount")],
        date: Annotated[str | None, _f(ATr, "date")] = None,
        memo: Annotated[str | None, _f(ATr, "memo")] = None,
        to_amount: Annotated[float | None, _f(ATr, "to_amount")] = None,
    ) -> ToolResult:
        args = ATr(from_=from_, to=to, amount=amount, date=date, memo=memo, to_amount=to_amount)
        return await run(lambda: backend.add_transfer(args))

    @mcp.tool(
        description="List transfers between accounts, newest first. from/to are dates; account matches either side.",
        annotations=READ_ONLY,
    )
    async def list_transfers(
        from_: Annotated[str | None, _f(LTr, "from_")] = None,
        to: Annotated[str | None, _f(LTr, "to")] = None,
        account: Annotated[str | None, _f(LTr, "account")] = None,
        limit: Annotated[int | None, _f(LTr, "limit")] = None,
    ) -> ToolResult:
        args = LTr(from_=from_, to=to, account=account, limit=limit)
        return await run(lambda: backend.list_transfers(args))

    @mcp.tool(
        description="Move a transfer (path from add/list) to the vault's .trash folder (recoverable).",
        annotations=DESTRUCTIVE,
    )
    async def delete_transfer(path: Annotated[str, _f(DeleteTransferArgs, "path")]) -> ToolResult:
        args = DeleteTransferArgs(path=path)
        return await run(lambda: backend.delete_transfer(args))

    # ---------- subscriptions ----------

    @mcp.tool(
        description="Track a recurring expense (streaming, software, phone plan): amount per cycle, default account "
        "and expense category, next due date. Record each payment with record_subscription_payment.",
    )
    async def add_subscription(
        name: Annotated[str, _f(AS, "name")],
        amount: Annotated[float, _f(AS, "amount")],
        account: Annotated[str, _f(AS, "account")],
        category: Annotated[str, _f(AS, "category")],
        next_due: Annotated[str, _f(AS, "next_due")],
        currency: Annotated[str | None, _f(AS, "currency")] = None,
        cycle: Annotated[Cycle | None, _f(AS, "cycle")] = None,
        started: Annotated[str | None, _f(AS, "started")] = None,
    ) -> ToolResult:
        args = AS(
            name=name,
            amount=amount,
            account=account,
            category=category,
            next_due=next_due,
            currency=currency,
            cycle=cycle,
            started=started,
        )
        return await run(lambda: backend.add_subscription(args))

    @mcp.tool(
        description="Change a subscription: price, currency, cycle, next_due, default account/category. "
        "active: false cancels it (cancelled_at defaults to today; payment history is kept), "
        "active: true reactivates. Subscriptions can't be renamed: payments link to them by name.",
    )
    async def update_subscription(
        name: Annotated[str, _f(US, "name")],
        amount: Annotated[float | None, _f(US, "amount")] = None,
        currency: Annotated[str | None, _f(US, "currency")] = None,
        cycle: Annotated[Cycle | None, _f(US, "cycle")] = None,
        next_due: Annotated[str | None, _f(US, "next_due")] = None,
        account: Annotated[str | None, _f(US, "account")] = None,
        category: Annotated[str | None, _f(US, "category")] = None,
        started: Annotated[str | None, _f(US, "started")] = None,
        active: Annotated[bool | None, _f(US, "active")] = None,
        cancelled_at: Annotated[str | None, _f(US, "cancelled_at")] = None,
    ) -> ToolResult:
        args = US(
            name=name,
            amount=amount,
            currency=currency,
            cycle=cycle,
            next_due=next_due,
            account=account,
            category=category,
            started=started,
            active=active,
            cancelled_at=cancelled_at,
        )
        return await run(lambda: backend.update_subscription(args))

    @mcp.tool(
        description="List subscriptions, soonest due first, with estimated monthly/yearly cost in VND "
        "(non-VND uses the last payment's FX rate), payments so far (count, total VND, last date), "
        "plus overall monthly/yearly totals and overdue / due-soon lists. "
        "Cancelled ones are hidden unless include_cancelled and never count in totals.",
        annotations=READ_ONLY,
    )
    async def list_subscriptions(
        include_cancelled: Annotated[bool | None, _f(LS, "include_cancelled")] = None,
        due_within_days: Annotated[int | None, _f(LS, "due_within_days")] = None,
    ) -> ToolResult:
        args = LS(include_cancelled=include_cancelled, due_within_days=due_within_days)
        return await run(lambda: backend.list_subscriptions(args))

    @mcp.tool(
        description="Record a subscription payment ('trả Claude tháng này'): creates the expense pre-filled from "
        "the subscription (amount, currency, account, category, memo; FX fetched for non-VND), linked to it, "
        "and moves next_due one cycle forward. Override amount/currency/account/fx_rate when the charge differed. "
        "advance: false keeps next_due.",
    )
    async def record_subscription_payment(
        name: Annotated[str, _f(RP, "name")],
        date: Annotated[str | None, _f(RP, "date")] = None,
        amount: Annotated[float | None, _f(RP, "amount")] = None,
        currency: Annotated[str | None, _f(RP, "currency")] = None,
        account: Annotated[str | None, _f(RP, "account")] = None,
        fx_rate: Annotated[float | None, _f(RP, "fx_rate")] = None,
        memo: Annotated[str | None, _f(RP, "memo")] = None,
        advance: Annotated[bool | None, _f(RP, "advance")] = None,
    ) -> ToolResult:
        args = RP(
            name=name,
            date=date,
            amount=amount,
            currency=currency,
            account=account,
            fx_rate=fx_rate,
            memo=memo,
            advance=advance,
        )
        return await run(lambda: backend.record_subscription_payment(args))
