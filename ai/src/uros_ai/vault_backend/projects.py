"""Projects (`Projects/<name>.md`) and tasks (`Tasks/<title>.md`). A task's title is its file name."""

import asyncio
import posixpath
from dataclasses import dataclass
from typing import get_args

from uros_ai.backend import (
    AddTaskArgs,
    CreateProjectArgs,
    ListProjectsArgs,
    ListTasksArgs,
    Priority,
    ProjectStatus,
    TaskStatus,
    UpdateProjectArgs,
    UpdateTaskArgs,
)
from uros_ai.vault_backend.context import Ctx, today
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.lib.dates import assert_iso_date, to_iso_date
from uros_ai.vault_backend.lib.text import name_key, same_name, str_or_none
from uros_ai.vault_backend.results import fields_of
from uros_ai.vault_backend.scaffold.templates import FOLDERS
from uros_ai.vault_backend.vault.frontmatter import new_note, set_fields
from uros_ai.vault_backend.vault.paths import link_target, safe_file_name, wiki_link

PROJECT_STATUSES: tuple[ProjectStatus, ...] = get_args(ProjectStatus)
TASK_STATUSES: tuple[TaskStatus, ...] = get_args(TaskStatus)
PRIORITIES: tuple[Priority, ...] = get_args(Priority)
PRIORITY_RANK: dict[Priority, int] = {"high": 0, "med": 1, "low": 2}


@dataclass
class Project:
    path: str
    name: str
    status: ProjectStatus
    area: str | None = None
    start: str | None = None
    due: str | None = None


@dataclass
class Task:
    path: str
    title: str
    status: TaskStatus
    priority: Priority
    due: str | None = None
    project: str | None = None
    created: str | None = None
    done_at: str | None = None


def one_of[T: str](options: tuple[T, ...], value: object, fallback: T) -> T:
    """The option equal to `value` in any case (a hand-typed "Doing" gives "doing"), else `fallback`."""
    v = value.strip().lower() if isinstance(value, str) else ""
    return next((o for o in options if o == v), fallback)


def clearable_date(value: str, field: str) -> str | None:
    """A date input where "" means clear (None). Call it only for a given value."""
    return assert_iso_date(value.strip(), field) if value.strip() else None


# ---------- loading ----------


async def load_projects(ctx: Ctx) -> list[Project]:
    scan = await ctx.vault.scan(FOLDERS.projects)
    return [
        Project(
            path=r.path,
            name=r.name,
            status=one_of(PROJECT_STATUSES, r.data.get("status"), "active"),
            area=str_or_none(r.data.get("area")),
            start=to_iso_date(r.data.get("start")),
            due=to_iso_date(r.data.get("due")),
        )
        for r in scan.records
    ]


async def load_tasks(ctx: Ctx) -> list[Task]:
    scan = await ctx.vault.scan(FOLDERS.tasks)
    return [
        Task(
            path=r.path,
            title=r.name,
            status=one_of(TASK_STATUSES, r.data.get("status"), "todo"),
            priority=one_of(PRIORITIES, r.data.get("priority"), "med"),
            due=to_iso_date(r.data.get("due")),
            project=link_target(r.data.get("project")),
            created=to_iso_date(r.data.get("created")),
            done_at=to_iso_date(r.data.get("done_at")),
        )
        for r in scan.records
    ]


def find_project(projects: list[Project], name: str) -> Project:
    hit = next((p for p in projects if same_name(p.name, name.strip())), None)
    if hit is None:
        names = [p.name for p in projects if p.status != "archived"]
        valid = f"Projects: {', '.join(names)}." if names else "No projects yet."
        raise UserError(f'Unknown project "{name}". {valid} Create one with create_project.')
    return hit


def task_project(projects: list[Project], name: str) -> Project:
    """A project a task may join. Archived projects are hidden from the board, so new tasks there get lost."""
    project = find_project(projects, name)
    if project.status == "archived":
        raise UserError(f'Project "{project.name}" is archived. Unarchive it with update_project first.')
    return project


def find_task(tasks: list[Task], ref: str) -> Task:
    """By vault path, else by exact title (any case), else by a title part that only one task has."""
    q = ref.strip()
    if not q:
        raise UserError("task is empty; pass a task path or title")
    by_path = next((t for t in tasks if t.path == q), None)
    if by_path is not None:
        return by_path
    lower = q.lower()
    exact = [t for t in tasks if t.title.lower() == lower]
    candidates = exact or [t for t in tasks if lower in t.title.lower()]
    if len(candidates) == 1:
        return candidates[0]
    if not candidates:
        raise UserError(f'No task matches "{q}". Use list_tasks to find it.')
    found = "; ".join(f"{t.title} ({t.path}, {t.status})" for t in candidates)
    raise UserError(f'"{q}" matches {len(candidates)} tasks: {found}. Pass the path instead.')


# ---------- projects ----------


async def create_project(ctx: Ctx, args: CreateProjectArgs) -> Project:
    name = safe_file_name(args.name)
    if any(same_name(p.name, name) for p in await load_projects(ctx)):
        raise UserError(f'Project "{name}" already exists')
    project = Project(
        path=f"{FOLDERS.projects}/{name}.md",
        name=name,
        status=args.status or "active",
        area=str_or_none(args.area),
        start=today(ctx),
        due=clearable_date(args.due, "due") if args.due is not None else None,
    )
    fields = {"status": project.status, "area": project.area, "start": project.start, "due": project.due}
    await ctx.vault.create(project.path, new_note(fields))
    return project


async def update_project(ctx: Ctx, args: UpdateProjectArgs) -> Project:
    project = find_project(await load_projects(ctx), args.name)
    fields: dict[str, object] = {}  # only the given fields; a key left out keeps its value
    if args.status is not None:
        fields["status"] = args.status
    if args.area is not None:
        fields["area"] = args.area.strip() or None
    if args.start is not None:
        fields["start"] = clearable_date(args.start, "start")
    if args.due is not None:
        fields["due"] = clearable_date(args.due, "due")
    rec = await ctx.vault.read(project.path)
    set_fields(rec.note, fields)
    await ctx.vault.write(project.path, rec.note)
    return find_project(await load_projects(ctx), project.name)


async def list_projects(ctx: Ctx, args: ListProjectsArgs) -> list[dict[str, object]]:
    projects, tasks = await asyncio.gather(load_projects(ctx), load_tasks(ctx))
    out = []
    for p in projects:
        if args.status and p.status != args.status:
            continue
        own = [t for t in tasks if same_name(t.project, p.name)]
        done = sum(t.status == "done" for t in own)
        out.append(fields_of(p) | {"open_tasks": len(own) - done, "done_tasks": done})
    return out


# ---------- tasks ----------


async def add_task(ctx: Ctx, args: AddTaskArgs) -> Task:
    title = safe_file_name(args.title)
    project = task_project(await load_projects(ctx), args.project).name if args.project else None
    due = clearable_date(args.due, "due") if args.due is not None else None
    # The title is the file name: a second "Write README" becomes "Write README 2" instead of failing.
    path = await ctx.vault.free_path(FOLDERS.tasks, title)
    task = Task(
        path=path,
        title=path[len(FOLDERS.tasks) + 1 : -len(".md")],
        status="todo",
        priority=args.priority or "med",
        due=due,
        project=project,
        created=today(ctx),
    )
    fields = {
        "status": task.status,
        "priority": task.priority,
        "due": due,
        "project": wiki_link(FOLDERS.projects, project) if project else None,
        "created": task.created,
        "done_at": None,
    }
    await ctx.vault.create(path, new_note(fields))
    return task


async def update_task(ctx: Ctx, args: UpdateTaskArgs) -> Task:
    task = find_task(await load_tasks(ctx), args.task)
    fields: dict[str, object] = {}  # only the given fields; a key left out keeps its value
    if args.status is not None:
        fields["status"] = args.status
    if args.priority is not None:
        fields["priority"] = args.priority
    if args.due is not None:
        fields["due"] = clearable_date(args.due, "due")
    if args.project is not None:
        name = task_project(await load_projects(ctx), args.project).name if args.project.strip() else None
        fields["project"] = wiki_link(FOLDERS.projects, name) if name else None
    if args.status is not None and args.status != task.status:
        fields["done_at"] = today(ctx) if args.status == "done" else None  # reopening clears it

    title = safe_file_name(args.title) if args.title is not None else task.title
    path = task.path if title == task.title else f"{posixpath.dirname(task.path)}/{title}.md"
    if path != task.path:
        await ctx.vault.rename(task.path, path)  # rename first: a name clash fails before any field is written

    rec = await ctx.vault.read(path)
    set_fields(rec.note, fields)
    await ctx.vault.write(path, rec.note)
    return find_task(await load_tasks(ctx), path)


def _task_order(t: Task) -> tuple[bool, str, int, tuple[str, str]]:
    """Due date first (no due date last), then priority high → low, then title."""
    return (t.due is None, t.due or "", PRIORITY_RANK[t.priority], name_key(t.title))


async def list_tasks(ctx: Ctx, args: ListTasksArgs) -> list[Task]:
    """Default status is "open": todo and doing. Filters combine with AND."""
    due_before = assert_iso_date(args.due_before, "due_before") if args.due_before else None
    now = today(ctx)
    status = args.status or "open"

    def keep(t: Task) -> bool:
        if status == "open" and t.status == "done":
            return False
        if status not in ("open", "all") and t.status != status:
            return False
        if args.project and not same_name(t.project, args.project.strip()):
            return False
        if due_before and (t.due is None or t.due >= due_before):
            return False
        return not args.overdue or (t.status != "done" and t.due is not None and t.due < now)

    return sorted(filter(keep, await load_tasks(ctx)), key=_task_order)
