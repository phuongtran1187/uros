import os
from typing import Any

import pytest
from helpers import CtxFixture, MakeCtx, as_json

from uros_ai.backend import (
    AddAccountArgs,
    AddTaskArgs,
    AddTransactionArgs,
    CreateHabitArgs,
    CreateProjectArgs,
    ListProjectsArgs,
    ListTasksArgs,
    LogHabitArgs,
    UpdateProjectArgs,
    UpdateTaskArgs,
)
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.finance.service import add_account, add_transaction
from uros_ai.vault_backend.habits import create_habit, log_habit
from uros_ai.vault_backend.overview import today_overview
from uros_ai.vault_backend.projects import (
    Task,
    add_task,
    create_project,
    list_projects,
    list_tasks,
    update_project,
    update_task,
)


@pytest.fixture
async def t(make_ctx: MakeCtx) -> CtxFixture:
    """One project: Personal OS (Learning, due 2026-12-31)."""
    t = await make_ctx()
    await create_project(t.ctx, CreateProjectArgs(name="Personal OS", area="Learning", due="2026-12-31"))
    return t


def read(t: CtxFixture, rel: str) -> str:
    return (t.root / rel).read_text()


def write(t: CtxFixture, rel: str, text: str) -> None:
    p = t.root / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text)


async def task(t: CtxFixture, title: str, **kw: Any) -> Task:
    return await add_task(t.ctx, AddTaskArgs(title=title, **kw))


async def update(t: CtxFixture, ref: str, **kw: Any) -> Any:
    return as_json(await update_task(t.ctx, UpdateTaskArgs(task=ref, **kw)))


async def titles(t: CtxFixture, **kw: Any) -> list[str]:
    return [x.title for x in await list_tasks(t.ctx, ListTasksArgs(**kw))]


# ---------- projects ----------


async def test_creates_with_start_date_rejects_duplicates_updates_and_clears_fields(t: CtxFixture) -> None:
    assert read(t, "Projects/Personal OS.md") == (
        "---\nstatus: active\narea: Learning\nstart: 2026-11-29\ndue: 2026-12-31\n---\n"
    )
    with pytest.raises(UserError, match="already exists"):
        await create_project(t.ctx, CreateProjectArgs(name="personal os"))
    p = as_json(await update_project(t.ctx, UpdateProjectArgs(name="personal os", status="paused", due="")))
    assert p == {
        "path": "Projects/Personal OS.md",
        "name": "Personal OS",
        "status": "paused",
        "area": "Learning",
        "start": "2026-11-29",
    }
    assert "due: null" in read(t, "Projects/Personal OS.md")
    with pytest.raises(UserError, match="Projects: Personal OS"):
        await update_project(t.ctx, UpdateProjectArgs(name="Nope"))


async def test_a_new_project_without_area_or_due_writes_nulls(t: CtxFixture) -> None:
    await create_project(t.ctx, CreateProjectArgs(name="Side", due=""))
    assert read(t, "Projects/Side.md") == "---\nstatus: active\narea: null\nstart: 2026-11-29\ndue: null\n---\n"


async def test_lists_with_task_counts(t: CtxFixture) -> None:
    await task(t, "Write README", project="Personal OS")
    x = await task(t, "Register MCP", project="personal os")
    await update(t, x.path, status="done")
    listed = as_json(await list_projects(t.ctx, ListProjectsArgs()))
    assert [(p["name"], p["open_tasks"], p["done_tasks"]) for p in listed] == [("Personal OS", 1, 1)]
    assert await list_projects(t.ctx, ListProjectsArgs(status="done")) == []


# ---------- tasks ----------


async def test_rejects_attaching_tasks_to_archived_projects_allows_done_ones(t: CtxFixture) -> None:
    old = await task(t, "Old task", project="Personal OS")
    await update_project(t.ctx, UpdateProjectArgs(name="Personal OS", status="archived"))
    with pytest.raises(UserError, match="archived.*update_project"):
        await task(t, "New", project="Personal OS")
    await create_project(t.ctx, CreateProjectArgs(name="Side"))
    moved = await task(t, "Move me", project="Side")
    with pytest.raises(UserError, match="archived"):
        await update(t, moved.path, project="Personal OS")
    # A task already on an archived project can still be edited.
    edited = await update(t, old.path, status="done")
    assert (edited["status"], edited["project"]) == ("done", "Personal OS")

    await update_project(t.ctx, UpdateProjectArgs(name="Side", status="done"))
    assert (await task(t, "Follow-up", project="Side")).project == "Side"


async def test_adds_a_task_linked_to_an_existing_project(t: CtxFixture) -> None:
    x = await task(t, "Write README", project="personal os", due="2026-12-04")
    assert as_json(x) == {
        "path": "Tasks/Write README.md",
        "title": "Write README",
        "status": "todo",
        "priority": "med",
        "due": "2026-12-04",
        "project": "Personal OS",
        "created": "2026-11-29",
    }
    assert read(t, x.path) == (
        "---\nstatus: todo\npriority: med\ndue: 2026-12-04\n"
        'project: "[[Projects/Personal OS|Personal OS]]"\ncreated: 2026-11-29\ndone_at: null\n---\n'
    )
    with pytest.raises(UserError, match="Unknown project"):
        await task(t, "x", project="Unknown")
    assert (await task(t, "Write README")).path == "Tasks/Write README 2.md"


async def test_done_writes_done_at_reopening_clears_it_user_notes_survive(t: CtxFixture) -> None:
    x = await task(t, "Write README")
    with (t.root / x.path).open("a") as f:
        f.write("Draft outline\n")
    done = await update(t, "write readme", status="done")
    assert (done["status"], done["done_at"]) == ("done", "2026-11-29")
    reopened = await update(t, "Write README", status="doing")
    assert "done_at" not in reopened
    assert "done_at: null" in read(t, x.path)
    assert "Draft outline" in read(t, x.path)


async def test_project_empty_string_detaches_the_task(t: CtxFixture) -> None:
    x = await task(t, "Write README", project="Personal OS")
    assert "project" not in await update(t, x.path, project="")
    assert "project: null" in read(t, x.path)


async def test_errors_on_ambiguous_titles_with_candidate_paths_accepts_unique_parts(t: CtxFixture) -> None:
    await task(t, "Write README")
    await task(t, "Write docs")
    with pytest.raises(UserError, match=r"matches 2 tasks: .*Tasks/Write README\.md.*Tasks/Write docs\.md"):
        await update(t, "write", priority="high")
    hit = await update(t, "docs", priority="high")
    assert (hit["title"], hit["priority"]) == ("Write docs", "high")
    with pytest.raises(UserError, match="No task matches"):
        await update(t, "nothing")


async def test_renames_on_title_change_without_clobbering_another_task(t: CtxFixture) -> None:
    await task(t, "A")
    await task(t, "B")
    assert (await update(t, "A", title="A2", due="2026-12-01"))["path"] == "Tasks/A2.md"
    with pytest.raises(UserError, match="Already exists"):
        await update(t, "A2", title="B", status="done")
    a2 = next(x for x in await list_tasks(t.ctx, ListTasksArgs(status="all")) if x.title == "A2")
    assert a2.status == "todo"  # the failed rename wrote nothing


async def test_allows_case_only_renames_and_keeps_nested_tasks_in_their_folder(t: CtxFixture) -> None:
    await task(t, "Do x")
    assert (await update(t, "Do x", title="Do X"))["path"] == "Tasks/Do X.md"
    assert os.listdir(t.root / "Tasks") == ["Do X.md"]

    write(t, "Tasks/Work/Deploy.md", "---\nstatus: todo\n---\n")
    assert (await update(t, "Deploy", title="Deploy v2"))["path"] == "Tasks/Work/Deploy v2.md"


async def test_rejects_an_empty_task_ref_and_resolves_titles_ending_in_md(t: CtxFixture) -> None:
    await task(t, "Read spec.md")
    with pytest.raises(UserError, match="empty"):
        await update(t, "  ", priority="high")
    assert (await update(t, "Read spec.md", priority="high"))["priority"] == "high"


async def test_filters_and_sorts_by_due_then_priority(t: CtxFixture) -> None:
    await task(t, "No due", priority="high")
    await task(t, "Late low", due="2026-11-20", priority="low")
    await task(t, "Late high", due="2026-11-20", priority="high")
    await task(t, "Tomorrow", due="2026-11-30", project="Personal OS")
    done = await task(t, "Old done", due="2026-11-01")
    await update(t, done.path, status="done")
    # Hand-made phone notes: no status/priority means todo/med; "Done" in any case is done.
    write(t, "Tasks/Manual.md", "---\ndue: 2026-11-25\n---\n")
    write(t, "Tasks/Typed.md", "---\nstatus: Done\n---\n")

    assert await titles(t) == ["Late high", "Late low", "Manual", "Tomorrow", "No due"]
    assert await titles(t, overdue=True) == ["Late high", "Late low", "Manual"]
    assert await titles(t, due_before="2026-11-25") == ["Late high", "Late low"]
    assert await titles(t, project="personal os") == ["Tomorrow"]
    assert await titles(t, status="done") == ["Old done", "Typed"]


async def test_titles_sort_ignoring_case_and_vietnamese_accents(t: CtxFixture) -> None:
    for title in ("Zalo", "Đi chợ", "ăn sáng", "Báo cáo"):
        await task(t, title)
    assert await titles(t) == ["ăn sáng", "Báo cáo", "Đi chợ", "Zalo"]


async def test_bad_dates_are_rejected_before_any_rename(t: CtxFixture) -> None:
    await task(t, "A")
    with pytest.raises(UserError, match='due must be YYYY-MM-DD, got "soon"'):
        await update(t, "A", title="A2", due="soon")
    assert os.listdir(t.root / "Tasks") == ["A.md"]


# ---------- today_overview ----------


async def test_overview_combines_tasks_pending_habits_and_month_to_date_money(t: CtxFixture) -> None:
    await task(t, "Overdue", due="2026-11-28")
    await task(t, "Today", due="2026-11-29")
    await task(t, "Later", due="2026-12-05")
    await create_habit(t.ctx, CreateHabitArgs(name="Exercise"))
    await create_habit(t.ctx, CreateHabitArgs(name="Learn English"))
    await log_habit(t.ctx, LogHabitArgs(habit="Exercise"))
    await add_account(t.ctx, AddAccountArgs(name="Cash"))
    for kind, amount, category, date in (
        ("expense", 85_000, "Food", None),
        ("income", 1_000_000, "Salary", "2026-11-01"),
        ("expense", 50_000, "Food", "2026-10-31"),
    ):
        args = AddTransactionArgs.model_validate(
            {"kind": kind, "amount": amount, "category": category, "account": "Cash", "date": date}
        )
        await add_transaction(t.ctx, args)

    o = as_json(await today_overview(t.ctx))
    assert [x["title"] for x in o["tasks_overdue"]] == ["Overdue"]
    assert [x["title"] for x in o["tasks_due_today"]] == ["Today"]
    assert o["habits_pending"] == [{"name": "Learn English", "current_streak": 0}]
    assert o["habits_done"] == ["Exercise"]
    assert o["subscriptions_due"] == []
    assert o["month_to_date"] == {
        "from": "2026-11-01",
        "to": "2026-11-29",
        "income_vnd": 1_000_000,
        "expense_vnd": 85_000,
        "net_vnd": 915_000,
    }
