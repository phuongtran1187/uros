"""Finance tools: accounts, transactions, transfers and subscriptions.

Each tool takes flat parameters, so the input schema is `{"name": ..., "currency": ...}`.
A single `args: Model` parameter would nest everything under "args".
Each parameter reuses its model field (`arg(Model, "name")`), so descriptions, limits and the
`from` alias are written once, in uros_ai.backend. The tool then builds the model and calls the backend.
"""

from typing import Annotated

from fastmcp import FastMCP
from fastmcp.tools import ToolResult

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
from uros_ai.tools.schema import DESTRUCTIVE, READ_ONLY, arg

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
        name: Annotated[str, arg(A, "name")],
        currency: Annotated[str | None, arg(A, "currency")] = None,
        opening_balance: Annotated[float | None, arg(A, "opening_balance")] = None,
    ) -> ToolResult:
        args = A(name=name, currency=currency, opening_balance=opening_balance)
        return await run(lambda: backend.add_account(args))

    @mcp.tool(
        description="List accounts with current balance (opening balance + income − expenses ± transfers). "
        "A negative credit-card balance is the amount owed. Archived accounts are hidden unless include_archived.",
        annotations=READ_ONLY,
    )
    async def list_accounts(
        include_archived: Annotated[bool | None, arg(LA, "include_archived")] = None,
    ) -> ToolResult:
        args = LA(include_archived=include_archived)
        return await run(lambda: backend.list_accounts(args))

    @mcp.tool(
        description="Edit an account: opening balance (credit card owed at start = negative), archive/unarchive, "
        "or currency (only while it has no transactions/transfers). "
        "Accounts can't be renamed: archive and add a new one.",
    )
    async def update_account(
        name: Annotated[str, arg(UA, "name")],
        opening_balance: Annotated[float | None, arg(UA, "opening_balance")] = None,
        archived: Annotated[bool | None, arg(UA, "archived")] = None,
        currency: Annotated[str | None, arg(UA, "currency")] = None,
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
        kind: Annotated[Kind, arg(AT, "kind")],
        amount: Annotated[float, arg(AT, "amount")],
        category: Annotated[str, arg(AT, "category")],
        account: Annotated[str, arg(AT, "account")],
        currency: Annotated[str | None, arg(AT, "currency")] = None,
        date: Annotated[str | None, arg(AT, "date")] = None,
        memo: Annotated[str | None, arg(AT, "memo")] = None,
        fx_rate: Annotated[float | None, arg(AT, "fx_rate")] = None,
        subscription: Annotated[str | None, arg(AT, "subscription")] = None,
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
        path: Annotated[str, arg(UT, "path")],
        kind: Annotated[Kind | None, arg(UT, "kind")] = None,
        amount: Annotated[float | None, arg(UT, "amount")] = None,
        category: Annotated[str | None, arg(UT, "category")] = None,
        account: Annotated[str | None, arg(UT, "account")] = None,
        currency: Annotated[str | None, arg(UT, "currency")] = None,
        date: Annotated[str | None, arg(UT, "date")] = None,
        memo: Annotated[str | None, arg(UT, "memo")] = None,
        fx_rate: Annotated[float | None, arg(UT, "fx_rate")] = None,
        subscription: Annotated[str | None, arg(UT, "subscription")] = None,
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
    async def delete_transaction(path: Annotated[str, arg(DeleteTransactionArgs, "path")]) -> ToolResult:
        args = DeleteTransactionArgs(path=path)
        return await run(lambda: backend.delete_transaction(args))

    @mcp.tool(
        description="List transactions, newest first, with VND value. Filters are optional and combine with AND.",
        annotations=READ_ONLY,
    )
    async def list_transactions(
        from_: Annotated[str | None, arg(LT, "from_")] = None,
        to: Annotated[str | None, arg(LT, "to")] = None,
        kind: Annotated[Kind | None, arg(LT, "kind")] = None,
        category: Annotated[str | None, arg(LT, "category")] = None,
        account: Annotated[str | None, arg(LT, "account")] = None,
        subscription: Annotated[str | None, arg(LT, "subscription")] = None,
        limit: Annotated[int | None, arg(LT, "limit")] = None,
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
        month: Annotated[str | None, arg(FS, "month")] = None,
        from_: Annotated[str | None, arg(FS, "from_")] = None,
        to: Annotated[str | None, arg(FS, "to")] = None,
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
        from_: Annotated[str, arg(ATr, "from_")],
        to: Annotated[str, arg(ATr, "to")],
        amount: Annotated[float, arg(ATr, "amount")],
        date: Annotated[str | None, arg(ATr, "date")] = None,
        memo: Annotated[str | None, arg(ATr, "memo")] = None,
        to_amount: Annotated[float | None, arg(ATr, "to_amount")] = None,
    ) -> ToolResult:
        args = ATr(from_=from_, to=to, amount=amount, date=date, memo=memo, to_amount=to_amount)
        return await run(lambda: backend.add_transfer(args))

    @mcp.tool(
        description="List transfers between accounts, newest first. from/to are dates; account matches either side.",
        annotations=READ_ONLY,
    )
    async def list_transfers(
        from_: Annotated[str | None, arg(LTr, "from_")] = None,
        to: Annotated[str | None, arg(LTr, "to")] = None,
        account: Annotated[str | None, arg(LTr, "account")] = None,
        limit: Annotated[int | None, arg(LTr, "limit")] = None,
    ) -> ToolResult:
        args = LTr(from_=from_, to=to, account=account, limit=limit)
        return await run(lambda: backend.list_transfers(args))

    @mcp.tool(
        description="Move a transfer (path from add/list) to the vault's .trash folder (recoverable).",
        annotations=DESTRUCTIVE,
    )
    async def delete_transfer(path: Annotated[str, arg(DeleteTransferArgs, "path")]) -> ToolResult:
        args = DeleteTransferArgs(path=path)
        return await run(lambda: backend.delete_transfer(args))

    # ---------- subscriptions ----------

    @mcp.tool(
        description="Track a recurring expense (streaming, software, phone plan): amount per cycle, default account "
        "and expense category, next due date. Record each payment with record_subscription_payment.",
    )
    async def add_subscription(
        name: Annotated[str, arg(AS, "name")],
        amount: Annotated[float, arg(AS, "amount")],
        account: Annotated[str, arg(AS, "account")],
        category: Annotated[str, arg(AS, "category")],
        next_due: Annotated[str, arg(AS, "next_due")],
        currency: Annotated[str | None, arg(AS, "currency")] = None,
        cycle: Annotated[Cycle | None, arg(AS, "cycle")] = None,
        started: Annotated[str | None, arg(AS, "started")] = None,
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
        name: Annotated[str, arg(US, "name")],
        amount: Annotated[float | None, arg(US, "amount")] = None,
        currency: Annotated[str | None, arg(US, "currency")] = None,
        cycle: Annotated[Cycle | None, arg(US, "cycle")] = None,
        next_due: Annotated[str | None, arg(US, "next_due")] = None,
        account: Annotated[str | None, arg(US, "account")] = None,
        category: Annotated[str | None, arg(US, "category")] = None,
        started: Annotated[str | None, arg(US, "started")] = None,
        active: Annotated[bool | None, arg(US, "active")] = None,
        cancelled_at: Annotated[str | None, arg(US, "cancelled_at")] = None,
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
        include_cancelled: Annotated[bool | None, arg(LS, "include_cancelled")] = None,
        due_within_days: Annotated[int | None, arg(LS, "due_within_days")] = None,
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
        name: Annotated[str, arg(RP, "name")],
        date: Annotated[str | None, arg(RP, "date")] = None,
        amount: Annotated[float | None, arg(RP, "amount")] = None,
        currency: Annotated[str | None, arg(RP, "currency")] = None,
        account: Annotated[str | None, arg(RP, "account")] = None,
        fx_rate: Annotated[float | None, arg(RP, "fx_rate")] = None,
        memo: Annotated[str | None, arg(RP, "memo")] = None,
        advance: Annotated[bool | None, arg(RP, "advance")] = None,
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
