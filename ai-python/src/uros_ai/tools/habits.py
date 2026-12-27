"""Habit tools: create, archive, daily check-ins and streaks."""

from typing import Annotated

from fastmcp import FastMCP
from fastmcp.tools import ToolResult

from uros_ai.backend import ArchiveHabitArgs, CreateHabitArgs, HabitBackend, HabitStatusArgs, LogHabitArgs
from uros_ai.tools.result import run
from uros_ai.tools.schema import READ_ONLY, arg

CH, AH, LH, HS = CreateHabitArgs, ArchiveHabitArgs, LogHabitArgs, HabitStatusArgs


def register_habit_tools(mcp: FastMCP, backend: HabitBackend) -> None:
    """Add the habit tools to `mcp`. The function name is the tool name."""

    @mcp.tool(
        description="Start tracking a daily habit. Adds a checkbox to the daily note template and a column to the "
        "Habits dashboard. Re-creating an archived habit reactivates it with its history. "
        "Habits can't be renamed: archive and create a new one."
    )
    async def create_habit(name: Annotated[str, arg(CH, "name")]) -> ToolResult:
        args = CH(name=name)
        return await run(lambda: backend.create_habit(args))

    @mcp.tool(description="Stop tracking a habit (active: false). Its check-in history in daily notes is kept.")
    async def archive_habit(name: Annotated[str, arg(AH, "name")]) -> ToolResult:
        args = AH(name=name)
        return await run(lambda: backend.archive_habit(args))

    @mcp.tool(
        description="Mark one or more habits done (or not done) for a day in Daily/YYYY/YYYY-MM-DD.md, "
        "creating the note if needed. Only habit checkboxes are touched; repeating the same log changes nothing."
    )
    async def log_habit(
        habit: Annotated[str | None, arg(LH, "habit")] = None,
        habits: Annotated[list[str] | None, arg(LH, "habits")] = None,
        date: Annotated[str | None, arg(LH, "date")] = None,
        done: Annotated[bool | None, arg(LH, "done")] = None,
    ) -> ToolResult:
        args = LH(habit=habit, habits=habits, date=date, done=done)
        return await run(lambda: backend.log_habit(args))

    @mcp.tool(
        description="Per active habit: current and longest streak, completion % over a range "
        "(default last 30 days), and whether it's done today. Today not yet done doesn't break the streak.",
        annotations=READ_ONLY,
    )
    async def habit_status(
        from_: Annotated[str | None, arg(HS, "from_")] = None,
        to: Annotated[str | None, arg(HS, "to")] = None,
    ) -> ToolResult:
        args = HS(from_=from_, to=to)
        return await run(lambda: backend.habit_status(args))
