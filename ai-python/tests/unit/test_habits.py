import json
from typing import Any

import pytest
from helpers import CtxFixture, MakeCtx, as_json
from ruamel.yaml import YAML

from uros_ai.backend import ArchiveHabitArgs, CreateHabitArgs, HabitStatusArgs, LogHabitArgs
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.habits import archive_habit, create_habit, habit_status, log_habit

BASE = "Dashboards/Habits.base"
TEMPLATE = "System/Templates/Daily.md"
TYPES = ".obsidian/types.json"


@pytest.fixture
async def t(make_ctx: MakeCtx) -> CtxFixture:
    return await make_ctx()


def read(t: CtxFixture, rel: str) -> str:
    return (t.root / rel).read_text()


def write(t: CtxFixture, rel: str, text: str) -> None:
    p = t.root / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text)


def yaml_of(text: str) -> Any:
    return YAML(typ="safe").load(text)


async def create(t: CtxFixture, name: str) -> Any:
    return as_json(await create_habit(t.ctx, CreateHabitArgs(name=name)))


async def archive(t: CtxFixture, name: str) -> None:
    await archive_habit(t.ctx, ArchiveHabitArgs(name=name))


async def log(t: CtxFixture, **kw: Any) -> Any:
    return as_json(await log_habit(t.ctx, LogHabitArgs(**kw)))


async def status(t: CtxFixture, **kw: Any) -> Any:
    return as_json(await habit_status(t.ctx, HabitStatusArgs.model_validate(kw)))


# ---------- create_habit ----------


async def test_create_writes_the_habit_and_wires_template_dashboard_and_property_type(t: CtxFixture) -> None:
    h = await create(t, "Learn English")
    assert h == {
        "path": "Habits/Learn English.md",
        "name": "Learn English",
        "key": "habit-learn-english",
        "active": True,
        "created": "2026-11-29",
        "updated": [TEMPLATE, BASE, TYPES],
    }
    assert read(t, h["path"]) == "---\nkey: habit-learn-english\nactive: true\ncreated: 2026-11-29\n---\n"

    template = read(t, TEMPLATE)
    assert 'date: "{{date:YYYY-MM-DD}}"' in template
    assert "habit-learn-english: false" in template

    view = next(v for v in yaml_of(read(t, BASE))["views"] if v["name"] == "Last 30 days")
    assert "note.habit-learn-english" in view["order"]
    assert view["summaries"] == {"note.habit-learn-english": "Checked"}

    assert json.loads(read(t, TYPES))["types"]["habit-learn-english"] == "checkbox"


async def test_keeps_user_edits_to_the_dashboard_and_is_idempotent_per_key(t: CtxFixture) -> None:
    write(t, BASE, read(t, BASE).replace("views:", "# my comment\nviews:"))
    await create(t, "Exercise")
    with pytest.raises(UserError, match="already exists"):
        await create(t, "exercise")
    text = read(t, BASE)
    assert "# my comment" in text
    assert text.count("note.habit-exercise") == 2  # order + summaries


async def test_recognizes_columns_obsidian_rewrote_without_the_note_prefix(t: CtxFixture) -> None:
    await create(t, "Exercise")
    await archive(t, "Exercise")
    write(t, BASE, read(t, BASE).replace("note.habit-exercise", "habit-exercise"))
    assert (await create(t, "Exercise"))["updated"] == []
    assert read(t, BASE).count("habit-exercise") == 2


async def test_a_retry_repairs_wiring_left_undone_by_an_interrupted_create(t: CtxFixture) -> None:
    await create(t, "Exercise")
    write(t, BASE, read(t, BASE).replace("\n      - note.habit-exercise", "", 1))
    assert (await create(t, "Exercise"))["updated"] == [BASE]


async def test_leaves_an_unparseable_types_json_untouched(t: CtxFixture) -> None:
    write(t, TYPES, "{broken")
    h = await create(t, "Exercise")
    assert TYPES not in h["updated"]
    assert read(t, TYPES) == "{broken"


async def test_leaves_a_types_json_that_is_not_an_object_untouched(t: CtxFixture) -> None:
    write(t, TYPES, "[]\n")
    assert TYPES not in (await create(t, "Exercise"))["updated"]
    assert read(t, TYPES) == "[]\n"


async def test_adds_the_order_list_when_the_view_has_none(t: CtxFixture) -> None:
    write(t, BASE, "views:\n  - type: table\n    name: Last 30 days\n")
    await create(t, "Exercise")
    assert read(t, BASE) == (
        "views:\n"
        "  - type: table\n"
        "    name: Last 30 days\n"
        "    order:\n"
        "      - note.date\n"
        "      - note.habit-exercise\n"
        "    summaries:\n"
        "      note.habit-exercise: Checked\n"
    )


async def test_skips_hand_made_habit_notes_that_cant_form_a_key(t: CtxFixture) -> None:
    write(t, "Habits/运动.md", "---\nactive: true\n---\n")
    await create(t, "Exercise")
    assert [h["name"] for h in (await status(t))["habits"]] == ["Exercise"]


async def test_vietnamese_names_get_an_ascii_key(t: CtxFixture) -> None:
    assert (await create(t, "Đọc sách"))["key"] == "habit-doc-sach"
    assert (await log(t, habit="habit-doc-sach"))["habits"] == ["Đọc sách"]


async def test_reactivates_an_archived_habit_instead_of_duplicating_it(t: CtxFixture) -> None:
    await create(t, "Exercise")
    await archive(t, "Exercise")
    assert (await status(t))["habits"] == []
    again = await create(t, "Exercise")
    assert (again["active"], again["reactivated"], again["updated"]) == (True, True, [])


# ---------- log_habit ----------


@pytest.fixture
async def two(t: CtxFixture) -> CtxFixture:
    await create(t, "Exercise")
    await create(t, "Learn English")
    return t


async def test_creates_the_daily_note_from_the_template_with_all_habit_keys(two: CtxFixture) -> None:
    r = await log(two, habit="exercise")
    assert (r["path"], r["created"], r["changed"]) == ("Daily/2026/2026-11-29.md", True, True)
    data = yaml_of(read(two, r["path"]).split("---")[1])
    assert data == {"date": "2026-11-29", "habit-exercise": True, "habit-learn-english": False}


async def test_fills_title_tokens_from_the_template(t: CtxFixture) -> None:
    write(t, TEMPLATE, '---\ndate: "{{date}}"\n---\n# {{title}}\n')
    await create(t, "Exercise")
    r = await log(t, habit="Exercise")
    assert read(t, r["path"]) == '---\ndate: "2026-11-29"\nhabit-exercise: true\n---\n# 2026-11-29\n'


async def test_relogging_is_a_no_op_and_user_body_and_props_are_kept(two: CtxFixture) -> None:
    rel = (await log(two, habit="Exercise", date="2026-11-28"))["path"]
    write(two, rel, read(two, rel).replace("---\n", "---\nmood: good\n", 1) + "Ran 5km\n")
    before_text, before_mtime = read(two, rel), (two.root / rel).stat().st_mtime_ns

    again = await log(two, habit="Exercise", date="2026-11-28")
    assert again["changed"] is False
    assert read(two, rel) == before_text
    assert (two.root / rel).stat().st_mtime_ns == before_mtime

    await log(two, habits=["Learn English"], date="2026-11-28")
    text = read(two, rel)
    assert "mood: good" in text
    assert "Ran 5km" in text
    assert "habit-learn-english: true" in text


async def test_rejects_unknown_archived_and_future_habits_and_dates(two: CtxFixture) -> None:
    with pytest.raises(UserError, match="Active habits: Exercise, Learn English"):
        await log(two, habit="Read")
    with pytest.raises(UserError, match="future"):
        await log(two, habit="Exercise", date="2026-11-30")
    await archive(two, "Exercise")
    with pytest.raises(UserError, match="Archived"):
        await log(two, habit="Exercise")
    with pytest.raises(UserError, match="habit or habits"):
        await log(two)


# ---------- habit_status ----------


async def test_computes_streaks_and_completion_counting_a_missing_daily_file_as_not_done(t: CtxFixture) -> None:
    await create(t, "Exercise")
    for date in ("2026-11-20", "2026-11-21", "2026-11-22", "2026-11-27", "2026-11-28"):
        await log(t, habit="Exercise", date=date)
    await log(t, habit="Exercise", date="2026-11-26", done=False)
    write(t, "Daily/2026/2026-11-19.md", "---\nhabit-exercise: true\n---\n")  # made on the phone: counts too

    s = await status(t, **{"from": "2026-11-20"}, to="2026-11-29")
    assert s["habits"] == [
        {
            "name": "Exercise",
            "key": "habit-exercise",
            "current_streak": 2,
            "longest_streak": 4,
            "done_in_range": 5,
            "days_in_range": 10,
            "completion_percent": 50,
            "done_today": False,
        }
    ]


async def test_does_not_count_days_before_the_habit_was_created(t: CtxFixture) -> None:
    await create(t, "Exercise")
    await log(t, habit="Exercise")
    s = await status(t)
    assert s["period"] == {"from": "2026-10-31", "to": "2026-11-29"}
    h = s["habits"][0]
    assert (h["days_in_range"], h["completion_percent"], h["done_today"], h["current_streak"]) == (1, 100, True, 1)


async def test_completion_keeps_one_decimal(t: CtxFixture) -> None:
    await create(t, "Exercise")
    await log(t, habit="Exercise", date="2026-11-27")
    s = await status(t, **{"from": "2026-11-27"})
    assert s["habits"][0]["completion_percent"] == 33.3  # 1 of 3 days


async def test_status_rejects_from_after_to(t: CtxFixture) -> None:
    with pytest.raises(UserError, match="from must be on or before to"):
        await status(t, **{"from": "2026-11-29"}, to="2026-11-28")
