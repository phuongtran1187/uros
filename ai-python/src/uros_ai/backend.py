"""The finance backend contract: tool inputs (Pydantic models) and the FinanceBackend protocol.

Field names, types and limits are the tool contract Claude already uses: keep them stable.
Optional fields default to None, which means "not given".
The tools only know FinanceBackend, so the storage behind it can change (vault files now, the Go API later).
"""

from typing import Literal, Protocol

from pydantic import BaseModel, ConfigDict, Field

Kind = Literal["expense", "income"]
Cycle = Literal["monthly", "quarterly", "yearly"]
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


class AddTransferArgs(Args):
    from_: str = Field(alias="from", description="Source account name")
    to: str = Field(description="Destination account name")
    amount: float = Field(gt=0)
    date: str | None = Field(None, description="YYYY-MM-DD, default today")
    memo: str | None = None
    to_amount: float | None = Field(
        None, gt=0, description="Only for cross-currency transfers, in the destination currency"
    )


class ListTransfersArgs(Args):
    from_: str | None = Field(None, alias="from", description=DATE)
    to: str | None = Field(None, description=DATE)
    account: str | None = None
    limit: int | None = Field(None, gt=0, le=500, description="Default 50")


class DeleteTransferArgs(Args):
    path: str


class AddSubscriptionArgs(Args):
    name: str = Field(description='Display name, e.g. "Claude", "FPT Play"')
    amount: float = Field(gt=0, description="Per cycle, in the subscription currency")
    account: str = Field(description="Account it is usually paid from")
    category: str = Field(description="Expense category from System/Config.md")
    next_due: str = Field(description="YYYY-MM-DD of the next charge")
    currency: str | None = Field(None, description="ISO code; defaults to the account currency")
    cycle: Cycle | None = Field(None, description="Default monthly")
    started: str | None = Field(None, description="YYYY-MM-DD the subscription began")


class UpdateSubscriptionArgs(Args):
    name: str
    amount: float | None = Field(None, gt=0)
    currency: str | None = None
    cycle: Cycle | None = None
    next_due: str | None = Field(None, description=DATE)
    account: str | None = None
    category: str | None = None
    started: str | None = Field(None, description=DATE)
    active: bool | None = None
    cancelled_at: str | None = Field(None, description="Only with active: false (or on a cancelled subscription)")


class ListSubscriptionsArgs(Args):
    include_cancelled: bool | None = None
    due_within_days: int | None = Field(None, ge=0, le=366, description="Window for due_soon, default 30")


class RecordSubscriptionPaymentArgs(Args):
    name: str = Field(description="Subscription name")
    date: str | None = Field(None, description="YYYY-MM-DD, default today")
    amount: float | None = Field(None, gt=0)
    currency: str | None = Field(None, description="Requires amount when it differs from the subscription currency")
    account: str | None = None
    fx_rate: float | None = Field(None, gt=0, description="Manual VND per 1 unit; skips fetching")
    memo: str | None = Field(None, description='Default "Subscription <name>"')
    advance: bool | None = Field(None, description="Default true")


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
    async def add_transfer(self, args: AddTransferArgs) -> object: ...
    async def list_transfers(self, args: ListTransfersArgs) -> object: ...
    async def delete_transfer(self, args: DeleteTransferArgs) -> object: ...
    async def add_subscription(self, args: AddSubscriptionArgs) -> object: ...
    async def update_subscription(self, args: UpdateSubscriptionArgs) -> object: ...
    async def list_subscriptions(self, args: ListSubscriptionsArgs) -> object: ...
    async def record_subscription_payment(self, args: RecordSubscriptionPaymentArgs) -> object: ...
