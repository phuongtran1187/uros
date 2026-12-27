"""Finance tools: accounts and transactions.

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
    AddTransactionArgs,
    DeleteTransactionArgs,
    FinanceBackend,
    FinanceSummaryArgs,
    Kind,
    ListAccountsArgs,
    ListTransactionsArgs,
    UpdateAccountArgs,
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


def register_finance_tools(mcp: FastMCP, backend: FinanceBackend) -> None:
    """Add the account and transaction tools to `mcp`. The function name is the tool name."""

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
