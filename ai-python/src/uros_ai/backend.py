"""The finance backend contract: tool inputs (Pydantic models) and the FinanceBackend protocol.

Field names, types and limits are the tool contract Claude already uses: keep them stable.
Optional fields default to None, which means "not given".
The tools only know FinanceBackend, so the storage behind it can change (vault files now, the Go API later).
"""

from typing import Literal, Protocol

from pydantic import BaseModel, ConfigDict, Field

Kind = Literal["expense", "income"]
DATE = "YYYY-MM-DD"


class Args(BaseModel):
    model_config = ConfigDict(validate_by_name=True, validate_by_alias=True, serialize_by_alias=True)


class AddAccountArgs(Args):
    name: str = Field(description='Display name, e.g. "Cash", "Vietcombank", "Visa"')
    currency: str | None = Field(None, description="ISO code, default VND")
    opening_balance: float | None = Field(None, description="Balance before tracking started, in the account currency")


class ListAccountsArgs(Args):
    include_archived: bool | None = None


class UpdateAccountArgs(Args):
    name: str
    opening_balance: float | None = Field(None, description="In the account currency")
    archived: bool | None = None
    currency: str | None = Field(None, description="ISO code")


class AddTransactionArgs(Args):
    kind: Kind
    amount: float = Field(gt=0, description="In the transaction currency")
    category: str
    account: str = Field(description="Account name")
    currency: str | None = Field(None, description="ISO code; defaults to the account currency")
    date: str | None = Field(None, description="YYYY-MM-DD, default today")
    memo: str | None = Field(None, description="Short description, e.g. 'lunch with team'")
    fx_rate: float | None = Field(None, gt=0, description="Manual VND per 1 unit; skips fetching")
    subscription: str | None = Field(None, description="Subscription name this expense pays for (link only)")


class UpdateTransactionArgs(Args):
    path: str
    kind: Kind | None = None
    amount: float | None = Field(None, gt=0)
    category: str | None = None
    account: str | None = None
    currency: str | None = None
    date: str | None = Field(None, description=DATE)
    memo: str | None = None
    fx_rate: float | None = Field(None, gt=0)
    subscription: str | None = Field(None, description="Subscription name to link; '' removes the link")


class DeleteTransactionArgs(Args):
    path: str


class ListTransactionsArgs(Args):
    from_: str | None = Field(None, alias="from", description=DATE)
    to: str | None = Field(None, description=DATE)
    kind: Kind | None = None
    category: str | None = None
    account: str | None = None
    subscription: str | None = Field(None, description="Only payments linked to this subscription")
    limit: int | None = Field(None, gt=0, le=500, description="Default 50")


class FinanceSummaryArgs(Args):
    month: str | None = Field(None, description="YYYY-MM")
    from_: str | None = Field(None, alias="from", description=DATE)
    to: str | None = Field(None, description=DATE)


class FinanceBackend(Protocol):
    """One method per finance tool. Each takes the tool's input model and returns a JSON-ready value."""

    async def add_account(self, args: AddAccountArgs) -> object: ...
    async def list_accounts(self, args: ListAccountsArgs) -> object: ...
    async def update_account(self, args: UpdateAccountArgs) -> object: ...
    async def add_transaction(self, args: AddTransactionArgs) -> object: ...
    async def update_transaction(self, args: UpdateTransactionArgs) -> object: ...
    async def delete_transaction(self, args: DeleteTransactionArgs) -> object: ...
    async def list_transactions(self, args: ListTransactionsArgs) -> object: ...
    async def finance_summary(self, args: FinanceSummaryArgs) -> object: ...
