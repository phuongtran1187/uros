"""today_overview: the daily briefing tool."""

from fastmcp import FastMCP
from fastmcp.tools import ToolResult

from uros_ai.backend import OverviewBackend
from uros_ai.tools.result import run
from uros_ai.tools.schema import READ_ONLY


def register_overview_tools(mcp: FastMCP, backend: OverviewBackend) -> None:
    """Add today_overview to `mcp`."""

    @mcp.tool(
        description="Daily briefing: overdue and due-today tasks, habits not yet done today (with streaks), "
        "subscriptions overdue or due within 3 days, month-to-date income/expense/net in VND.",
        annotations=READ_ONLY,
    )
    async def today_overview() -> ToolResult:
        return await run(backend.today_overview)
