"""The backend contract: tool inputs (Pydantic models) and one protocol per tool group.

Field names, types and limits are the tool contract Claude already uses: keep them stable.
Optional fields default to None, which means "not given".
The tools only know these protocols, so the storage behind it can change (vault files now, the Go API later).
"""

from typing import Literal, Protocol

from pydantic import BaseModel, ConfigDict, Field

Kind = Literal["expense", "income"]
Cycle = Literal["monthly", "quarterly", "yearly"]
ProjectStatus = Literal["active", "paused", "done", "archived"]
TaskStatus = Literal["todo", "doing", "done"]
Priority = Literal["low", "med", "high"]
TaskFilterStatus = Literal["todo", "doing", "done", "open", "all"]
DATE = "YYYY-MM-DD"
CLEARABLE_DATE = "YYYY-MM-DD, or '' to clear"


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


# ---------- habits ----------


class CreateHabitArgs(Args):
    name: str = Field(description='e.g. "Exercise", "Learn English"')


class ArchiveHabitArgs(Args):
    name: str


class LogHabitArgs(Args):
    habit: str | None = Field(None, description="Habit name")
    habits: list[str] | None = Field(None, description="Several habit names at once")
    date: str | None = Field(None, description="YYYY-MM-DD, default today")
    done: bool | None = Field(None, description="Default true; false un-checks")


class HabitStatusArgs(Args):
    from_: str | None = Field(None, alias="from", description=DATE)
    to: str | None = Field(None, description="Default today")


class HabitBackend(Protocol):
    async def create_habit(self, args: CreateHabitArgs) -> object: ...
    async def archive_habit(self, args: ArchiveHabitArgs) -> object: ...
    async def log_habit(self, args: LogHabitArgs) -> object: ...
    async def habit_status(self, args: HabitStatusArgs) -> object: ...


# ---------- projects and tasks ----------


class CreateProjectArgs(Args):
    name: str
    area: str | None = Field(None, description='Life area, e.g. "Work", "Health", "Learning"')
    due: str | None = Field(None, description=DATE)
    status: ProjectStatus | None = Field(None, description="Default active")


class UpdateProjectArgs(Args):
    name: str
    status: ProjectStatus | None = None
    area: str | None = Field(None, description="'' to clear")
    start: str | None = Field(None, description=CLEARABLE_DATE)
    due: str | None = Field(None, description=CLEARABLE_DATE)


class ListProjectsArgs(Args):
    status: ProjectStatus | None = None


class AddTaskArgs(Args):
    title: str
    project: str | None = Field(None, description="Existing, non-archived project name")
    due: str | None = Field(None, description=DATE)
    priority: Priority | None = Field(None, description="Default med")


class UpdateTaskArgs(Args):
    task: str = Field(description="Task path or title")
    status: TaskStatus | None = None
    due: str | None = Field(None, description=CLEARABLE_DATE)
    priority: Priority | None = None
    project: str | None = Field(None, description="Non-archived project name, or '' to detach")
    title: str | None = Field(None, description="New title")


class ListTasksArgs(Args):
    status: TaskFilterStatus | None = None
    project: str | None = None
    due_before: str | None = Field(None, description="Due strictly before this date")
    overdue: bool | None = Field(None, description="Only open tasks due before today")


class ProjectBackend(Protocol):
    async def create_project(self, args: CreateProjectArgs) -> object: ...
    async def update_project(self, args: UpdateProjectArgs) -> object: ...
    async def list_projects(self, args: ListProjectsArgs) -> object: ...
    async def add_task(self, args: AddTaskArgs) -> object: ...
    async def update_task(self, args: UpdateTaskArgs) -> object: ...
    async def list_tasks(self, args: ListTasksArgs) -> object: ...


# ---------- overview ----------


class OverviewBackend(Protocol):
    async def today_overview(self) -> object: ...


class Backend(FinanceBackend, HabitBackend, ProjectBackend, OverviewBackend, Protocol):
    """Every tool group. The server needs one of these; each tool group only sees its own part."""
