"""Project and task tools."""

from typing import Annotated

from fastmcp import FastMCP
from fastmcp.tools import ToolResult

from uros_ai.backend import (
    AddTaskArgs,
    CreateProjectArgs,
    ListProjectsArgs,
    ListTasksArgs,
    Priority,
    ProjectBackend,
    ProjectStatus,
    TaskFilterStatus,
    TaskStatus,
    UpdateProjectArgs,
    UpdateTaskArgs,
)
from uros_ai.tools.result import run
from uros_ai.tools.schema import READ_ONLY, arg

CP, UP, LP = CreateProjectArgs, UpdateProjectArgs, ListProjectsArgs
AT, UT, LT = AddTaskArgs, UpdateTaskArgs, ListTasksArgs


def register_project_tools(mcp: FastMCP, backend: ProjectBackend) -> None:
    """Add the project and task tools to `mcp`. The function name is the tool name."""

    @mcp.tool(description="Create a project (Projects/<name>.md). Tasks can then be attached to it by name.")
    async def create_project(
        name: Annotated[str, arg(CP, "name")],
        area: Annotated[str | None, arg(CP, "area")] = None,
        due: Annotated[str | None, arg(CP, "due")] = None,
        status: Annotated[ProjectStatus | None, arg(CP, "status")] = None,
    ) -> ToolResult:
        args = CP(name=name, area=area, due=due, status=status)
        return await run(lambda: backend.create_project(args))

    @mcp.tool(description="Change a project's status, area or dates. Only given fields change; notes are kept.")
    async def update_project(
        name: Annotated[str, arg(UP, "name")],
        status: Annotated[ProjectStatus | None, arg(UP, "status")] = None,
        area: Annotated[str | None, arg(UP, "area")] = None,
        start: Annotated[str | None, arg(UP, "start")] = None,
        due: Annotated[str | None, arg(UP, "due")] = None,
    ) -> ToolResult:
        args = UP(name=name, status=status, area=area, start=start, due=due)
        return await run(lambda: backend.update_project(args))

    @mcp.tool(description="List projects with open and done task counts.", annotations=READ_ONLY)
    async def list_projects(status: Annotated[ProjectStatus | None, arg(LP, "status")] = None) -> ToolResult:
        args = LP(status=status)
        return await run(lambda: backend.list_projects(args))

    @mcp.tool(
        description="Add a task (Tasks/<title>.md, status todo). "
        "Resolve relative dates like 'Friday' to YYYY-MM-DD first."
    )
    async def add_task(
        title: Annotated[str, arg(AT, "title")],
        project: Annotated[str | None, arg(AT, "project")] = None,
        due: Annotated[str | None, arg(AT, "due")] = None,
        priority: Annotated[Priority | None, arg(AT, "priority")] = None,
    ) -> ToolResult:
        args = AT(title=title, project=project, due=due, priority=priority)
        return await run(lambda: backend.add_task(args))

    @mcp.tool(
        description="Change a task: status (done records done_at), due, priority, project or title "
        "(renames the file). `task` is a path or a title; an ambiguous title returns the candidates."
    )
    async def update_task(
        task: Annotated[str, arg(UT, "task")],
        status: Annotated[TaskStatus | None, arg(UT, "status")] = None,
        due: Annotated[str | None, arg(UT, "due")] = None,
        priority: Annotated[Priority | None, arg(UT, "priority")] = None,
        project: Annotated[str | None, arg(UT, "project")] = None,
        title: Annotated[str | None, arg(UT, "title")] = None,
    ) -> ToolResult:
        args = UT(task=task, status=status, due=due, priority=priority, project=project, title=title)
        return await run(lambda: backend.update_task(args))

    @mcp.tool(
        description="List tasks sorted by due date then priority. Default status 'open' (todo + doing). "
        "Filters combine with AND.",
        annotations=READ_ONLY,
    )
    async def list_tasks(
        status: Annotated[TaskFilterStatus | None, arg(LT, "status")] = None,
        project: Annotated[str | None, arg(LT, "project")] = None,
        due_before: Annotated[str | None, arg(LT, "due_before")] = None,
        overdue: Annotated[bool | None, arg(LT, "overdue")] = None,
    ) -> ToolResult:
        args = LT(status=status, project=project, due_before=due_before, overdue=overdue)
        return await run(lambda: backend.list_tasks(args))
