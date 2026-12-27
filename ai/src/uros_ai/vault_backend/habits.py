"""Habits: habit notes, daily check-ins and streaks.

A habit is `Habits/<name>.md`. Its daily key is `habit-<slug>`, and a check-in is
`habit-exercise: true` in `Daily/YYYY/YYYY-MM-DD.md`.
"""

import asyncio
import dataclasses
import json
import re
from dataclasses import dataclass
from io import StringIO

from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedMap, CommentedSeq
from ruamel.yaml.error import YAMLError

from uros_ai.backend import ArchiveHabitArgs, CreateHabitArgs, HabitStatusArgs, LogHabitArgs
from uros_ai.vault_backend.context import Ctx, today
from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.lib.dates import add_days, assert_iso_date, is_iso_date, to_iso_date
from uros_ai.vault_backend.lib.money import round_half_up
from uros_ai.vault_backend.lib.streaks import compute_streaks
from uros_ai.vault_backend.lib.text import str_or_none
from uros_ai.vault_backend.results import fields_of
from uros_ai.vault_backend.scaffold.templates import FOLDERS
from uros_ai.vault_backend.vault.frontmatter import Note, new_note, parse_note, set_fields
from uros_ai.vault_backend.vault.paths import safe_file_name, slugify

DAILY_TEMPLATE = f"{FOLDERS.templates}/Daily.md"
HABITS_BASE = f"{FOLDERS.dashboards}/Habits.base"
HABITS_VIEW = "Last 30 days"
TYPES_JSON = ".obsidian/types.json"
TEMPLATE_TOKEN = re.compile(r"\{\{(?:date(?::YYYY-MM-DD)?|title)\}\}")
DEFAULT_DAYS = 30


@dataclass
class Habit:
    path: str
    name: str
    key: str
    active: bool
    created: str | None = None


def habit_key(name: str) -> str:
    slug = slugify(name)
    if not slug:
        raise UserError(f'"{name}" needs at least one letter or digit for its habit key')
    return f"habit-{slug}"


async def load_habits(ctx: Ctx) -> list[Habit]:
    scan = await ctx.vault.scan(FOLDERS.habits)
    habits = []
    for r in scan.records:
        key = str_or_none(r.data.get("key")) or f"habit-{slugify(r.name)}"
        if key == "habit-":  # a hand-made note whose name has no letter or digit can't have a daily key
            continue
        active = r.data.get("active") is not False
        habits.append(
            Habit(path=r.path, name=r.name, key=key, active=active, created=to_iso_date(r.data.get("created")))
        )
    return habits


def find_habit(habits: list[Habit], ref: str) -> Habit | None:
    """By name (any case) or by key; "Learn English", "learn english" and "habit-learn-english" all match."""
    q = ref.strip().lower()
    slug_key = f"habit-{slugify(ref)}"
    return next((h for h in habits if h.name.lower() == q or h.key in (q, slug_key)), None)


def resolve_habit(habits: list[Habit], ref: str) -> Habit:
    habit = find_habit(habits, ref)
    if habit is None:
        names = [h.name for h in habits if h.active]
        valid = f"Active habits: {', '.join(names)}." if names else "No habits yet."
        raise UserError(f'Unknown habit "{ref}". {valid} Create one with create_habit.')
    return habit


def daily_path(date: str) -> str:
    return f"{FOLDERS.daily}/{date[:4]}/{date}.md"


# ---------- wiring a new habit key into the vault ----------
# Each step edits one file, only if the key is missing, and says whether it wrote.
# So running create_habit again finishes a create that stopped halfway.


async def add_key_to_daily_template(ctx: Ctx, key: str) -> bool:
    """`key: false` in the daily template, so daily notes made in Obsidian get the checkbox."""
    if not await ctx.vault.exists(DAILY_TEMPLATE):
        return False
    rec = await ctx.vault.read(DAILY_TEMPLATE)
    if key in rec.data:
        return False
    set_fields(rec.note, {key: False})
    await ctx.vault.write(DAILY_TEMPLATE, rec.note)
    return True


def _base_yaml() -> YAML:
    """Round-trip YAML for .base files: comments, quotes and order stay as the user left them."""
    y = YAML()
    y.preserve_quotes = True
    y.indent(mapping=2, sequence=4, offset=2)
    y.width = 2**31  # never fold long lines
    return y


async def add_key_to_habits_base(ctx: Ctx, key: str) -> bool:
    """The habit column and a "Checked" summary in the dashboard view. Edits the file in place."""
    if not await ctx.vault.exists(HABITS_BASE):
        return False
    y = _base_yaml()
    try:
        doc = y.load(await ctx.vault.read_text(HABITS_BASE))
    except YAMLError:
        return False
    views = doc.get("views") if isinstance(doc, CommentedMap) else None
    if not isinstance(views, CommentedSeq):
        return False
    view = next((v for v in views if isinstance(v, CommentedMap) and v.get("name") == HABITS_VIEW), None)
    if view is None:
        return False

    column = f"note.{key}"

    def present(v: object) -> bool:
        return v in (column, key)  # Obsidian saves `note.x` as plain `x`; accept both

    changed = False
    order = view.get("order")
    if not isinstance(order, CommentedSeq):
        order = CommentedSeq(["note.date"])
        view["order"] = order
        changed = True
    if not any(present(i) for i in order):
        order.append(column)
        changed = True
    summaries = view.get("summaries")
    if not isinstance(summaries, CommentedMap):
        summaries = CommentedMap()
        view["summaries"] = summaries
    if not any(present(k) for k in summaries):
        summaries[column] = "Checked"
        changed = True
    if changed:
        buf = StringIO()
        y.dump(doc, buf)
        await ctx.vault.write_text(HABITS_BASE, buf.getvalue())
    return changed


async def add_key_to_property_types(ctx: Ctx, key: str) -> bool:
    """The key as a checkbox property in .obsidian/types.json, so Obsidian (mobile too) shows a toggle."""
    data: dict[str, object] = {}
    if await ctx.vault.exists(TYPES_JSON):
        try:
            loaded = json.loads(await ctx.vault.read_text(TYPES_JSON))
        except ValueError:
            return False  # Obsidian owns this file: never overwrite one we can't read
        if not isinstance(loaded, dict):
            return False
        data = loaded
    types = data.get("types")
    types = types if isinstance(types, dict) else {}
    if key in types:
        return False
    data["types"] = {**types, key: "checkbox"}
    await ctx.vault.write_text(TYPES_JSON, json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    return True


# ---------- habits ----------


async def create_habit(ctx: Ctx, args: CreateHabitArgs) -> dict[str, object]:
    name = safe_file_name(args.name)
    key = habit_key(name)
    existing = next((h for h in await load_habits(ctx) if h.name.lower() == name.lower() or h.key == key), None)

    reactivated = False
    if existing is not None and existing.active:
        habit = existing  # still wire the key below, so a retry repairs a create that stopped halfway
    elif existing is not None:
        rec = await ctx.vault.read(existing.path)
        set_fields(rec.note, {"active": True})
        await ctx.vault.write(existing.path, rec.note)
        habit = dataclasses.replace(existing, active=True)
        reactivated = True
    else:
        path = f"{FOLDERS.habits}/{name}.md"
        created = today(ctx)
        await ctx.vault.create(path, new_note({"key": key, "active": True, "created": created}))
        habit = Habit(path=path, name=name, key=key, active=True, created=created)

    updated = []
    if await add_key_to_daily_template(ctx, habit.key):
        updated.append(DAILY_TEMPLATE)
    if await add_key_to_habits_base(ctx, habit.key):
        updated.append(HABITS_BASE)
    if await add_key_to_property_types(ctx, habit.key):
        updated.append(TYPES_JSON)
    if existing is not None and existing.active and not updated:
        raise UserError(f'Habit "{existing.name}" already exists (key {existing.key})')

    return fields_of(habit) | ({"reactivated": True} if reactivated else {}) | {"updated": updated}


async def archive_habit(ctx: Ctx, args: ArchiveHabitArgs) -> Habit:
    habit = resolve_habit(await load_habits(ctx), args.name)
    if habit.active:
        rec = await ctx.vault.read(habit.path)
        set_fields(rec.note, {"active": False})
        await ctx.vault.write(habit.path, rec.note)
    return dataclasses.replace(habit, active=False)


# ---------- daily check-ins ----------


async def _daily_from_template(ctx: Ctx, date: str) -> Note:
    """A new daily note from the template, with its {{date}} and {{title}} tokens filled in."""
    if not await ctx.vault.exists(DAILY_TEMPLATE):
        return new_note({"date": date})
    text = TEMPLATE_TOKEN.sub(date, await ctx.vault.read_text(DAILY_TEMPLATE))
    note = parse_note(text)
    set_fields(note, {"date": date})
    return note


async def log_habit(ctx: Ctx, args: LogHabitArgs) -> dict[str, object]:
    refs = ([args.habit] if args.habit else []) + (args.habits or [])
    if not refs:
        raise UserError("Pass habit or habits")
    now = today(ctx)
    date = assert_iso_date(args.date) if args.date else now
    if date > now:
        raise UserError(f"Cannot log a future date ({date})")
    done = args.done if args.done is not None else True

    all_habits = await load_habits(ctx)
    targets = [resolve_habit(all_habits, r) for r in refs]
    archived = [h.name for h in targets if not h.active]
    if archived:
        raise UserError(f"Archived habit(s): {', '.join(archived)}. Re-create to reactivate.")

    path = daily_path(date)
    created = not await ctx.vault.exists(path)
    if created:
        note, data = await _daily_from_template(ctx, date), {}
    else:
        rec = await ctx.vault.read(path)
        note, data = rec.note, rec.data
    changes = {h.key: done for h in targets if data.get(h.key) is not done}
    set_fields(note, changes)
    if created or changes:  # nothing to change: leave the file alone (no rewrite, no new mtime)
        await ctx.vault.write(path, note)

    return {
        "path": path,
        "date": date,
        "done": done,
        "habits": [h.name for h in targets],
        "created": created,
        "changed": created or bool(changes),
    }


async def _done_dates_by_key(ctx: Ctx) -> dict[str, set[str]]:
    """For each habit key, the dates it is `true`. The daily file name wins over its `date` property."""
    scan = await ctx.vault.scan(FOLDERS.daily)
    by_key: dict[str, set[str]] = {}
    for r in scan.records:
        date = r.name if is_iso_date(r.name) else to_iso_date(r.data.get("date"))
        if date is None:
            continue
        for k, v in r.data.items():
            if k.startswith("habit-") and v is True:
                by_key.setdefault(k, set()).add(date)
    return by_key


@dataclass
class HabitStatus:
    name: str
    key: str
    current_streak: int
    longest_streak: int
    done_in_range: int
    days_in_range: int
    completion_percent: float
    done_today: bool


def _status(habit: Habit, done: set[str], from_: str, to: str) -> HabitStatus:
    # Days before the habit existed don't count. A backfilled check-in moves its start earlier.
    first = min([d for d in (habit.created, *done) if d], default=None)
    start = first if first is not None and first > from_ else from_
    days = hits = 0
    d = start
    while d <= to:
        days += 1
        if d in done:
            hits += 1
        d = add_days(d, 1)
    streaks = compute_streaks(done, to)
    return HabitStatus(
        name=habit.name,
        key=habit.key,
        current_streak=streaks.current,
        longest_streak=streaks.longest,
        done_in_range=hits,
        days_in_range=days,
        completion_percent=round_half_up(hits / days * 1000) / 10 if days else 0,
        done_today=to in done,
    )


async def habit_status(ctx: Ctx, args: HabitStatusArgs) -> dict[str, object]:
    """Streaks and completion of active habits. `to` defaults to today, `from` to 29 days before `to`."""
    to = assert_iso_date(args.to, "to") if args.to else today(ctx)
    from_ = assert_iso_date(args.from_, "from") if args.from_ else add_days(to, -(DEFAULT_DAYS - 1))
    if from_ > to:
        raise UserError("from must be on or before to")

    return {"period": {"from": from_, "to": to}, "habits": await habit_statuses(ctx, from_, to)}


async def habit_statuses(ctx: Ctx, from_: str, to: str) -> list[HabitStatus]:
    """Status of each active habit over from_..to (both valid dates, from_ <= to)."""
    habits, done_by_key = await asyncio.gather(load_habits(ctx), _done_dates_by_key(ctx))
    return [_status(h, done_by_key.get(h.key, set()), from_, to) for h in habits if h.active]
