"""today_overview: one call that combines tasks, habits, subscriptions and money for today."""

import asyncio

from uros_ai.backend import FinanceSummaryArgs, ListTasksArgs
from uros_ai.vault_backend.context import Ctx, today
from uros_ai.vault_backend.finance.service import finance_summary
from uros_ai.vault_backend.finance.subscriptions import due_subscriptions
from uros_ai.vault_backend.habits import habit_statuses
from uros_ai.vault_backend.projects import list_tasks

SUBSCRIPTION_LOOKAHEAD_DAYS = 3  # due within this many days shows up; overdue always does


async def today_overview(ctx: Ctx) -> dict[str, object]:
    """Open tasks overdue or due today, habits left today, subscriptions due, month-to-date money."""
    date = today(ctx)
    month_start = f"{date[:7]}-01"
    open_tasks, statuses, money, subs_due = await asyncio.gather(
        list_tasks(ctx, ListTasksArgs(status="open")),
        habit_statuses(ctx, date, date),
        finance_summary(ctx, FinanceSummaryArgs(from_=month_start, to=date)),
        due_subscriptions(ctx, SUBSCRIPTION_LOOKAHEAD_DAYS),
    )
    return {
        "date": date,
        "tasks_overdue": [t for t in open_tasks if t.due and t.due < date],
        "tasks_due_today": [t for t in open_tasks if t.due == date],
        "habits_pending": [{"name": h.name, "current_streak": h.current_streak} for h in statuses if not h.done_today],
        "habits_done": [h.name for h in statuses if h.done_today],
        "subscriptions_due": subs_due,
        "month_to_date": {
            "from": month_start,
            "to": date,
            "income_vnd": money["income_vnd"],
            "expense_vnd": money["expense_vnd"],
            "net_vnd": money["net_vnd"],
        },
    }
