"""Markdown notes with YAML frontmatter, written the way the vault expects.

Rules (same bytes as the notes already in the vault):
- dates like 2026-11-29 stay plain strings, never timestamps
- `None` is written as `null`; whole floats as ints (25000, not 25000.0)
- strings are quoted only when YAML needs it, with double quotes
  (single quotes when the text has a `"` and no `'`)
- multi-line strings use a `|` block; lists are indented `  - a`
- comments, key order and unknown keys survive an edit
"""

import re
from collections.abc import Mapping
from dataclasses import dataclass, field
from io import StringIO
from typing import Any

from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedMap
from ruamel.yaml.emitter import Emitter
from ruamel.yaml.error import MarkedYAMLError, YAMLError
from ruamel.yaml.representer import RoundTripRepresenter
from ruamel.yaml.resolver import VersionedResolver

OPEN = re.compile(r"---[ \t]*\r?\n")
CLOSE = re.compile(r"^---[ \t]*\r?$", re.MULTILINE)  # \r?: Windows line endings
LEADING_NEWLINE = re.compile(r"\r?\n")


class _NoDateResolver(VersionedResolver):
    """Treat 2026-11-29 as a plain string, so it is read as str and written without quotes."""

    def add_version_implicit_resolver(self, version: Any, tag: Any, regexp: Any, first: Any) -> None:
        if tag != "tag:yaml.org,2002:timestamp":
            super().add_version_implicit_resolver(version, tag, regexp, first)


class _Emitter(Emitter):
    """Prefer double quotes when YAML picks quotes by itself."""

    def choose_scalar_style(self) -> Any:
        style = super().choose_scalar_style()
        event = self.event
        if style == "'" and event.style != "'" and not ('"' in event.value and "'" not in event.value):
            return '"'
        return style


class _Representer(RoundTripRepresenter):
    pass


def _represent_none(rep: RoundTripRepresenter, _: None) -> Any:
    return rep.represent_scalar("tag:yaml.org,2002:null", "null")


def _represent_float(rep: RoundTripRepresenter, value: float) -> Any:
    if value.is_integer():
        return rep.represent_int(int(value))
    return rep.represent_scalar("tag:yaml.org,2002:float", repr(value))


def _represent_str(rep: RoundTripRepresenter, value: str) -> Any:
    if "\n" in value:
        return rep.represent_scalar("tag:yaml.org,2002:str", value, style="|")
    return rep.represent_str(value)


_Representer.add_representer(type(None), _represent_none)
_Representer.add_representer(float, _represent_float)
_Representer.add_representer(str, _represent_str)


def _yaml() -> YAML:
    y = YAML(typ="rt")
    y.Resolver = _NoDateResolver
    y.Representer = _Representer
    y.Emitter = _Emitter
    y.preserve_quotes = True  # keep a user's 'quoted' values as they were
    y.width = 2**31  # never fold long lines
    y.indent(mapping=2, sequence=4, offset=2)  # lists as "  - a"
    return y


class InvalidNoteError(ValueError):
    """The frontmatter can't be read. Scans report the note instead of failing."""


@dataclass
class Note:
    """A note split into frontmatter (keeps order and comments) and the body text."""

    doc: CommentedMap = field(default_factory=CommentedMap)
    body: str = ""


def parse_note(text: str) -> Note:
    """Split a note. No frontmatter, or no closing `---`: empty doc and the whole text as body."""
    open_ = OPEN.match(text)
    if open_ is None:
        return Note(body=text)
    rest = text[open_.end() :]
    close = CLOSE.search(rest)
    if close is None:
        return Note(body=text)
    yaml_text = rest[: close.start()]
    body = rest[close.end() :]
    if m := LEADING_NEWLINE.match(body):
        body = body[m.end() :]
    try:
        doc = _yaml().load(yaml_text)
    except YAMLError as e:
        raise InvalidNoteError(f"Invalid frontmatter: {_short(e)}") from e
    if doc is None:  # "---\n---": empty frontmatter
        doc = CommentedMap()
    if not isinstance(doc, CommentedMap):  # a list or plain text: refuse, so it is never overwritten
        raise InvalidNoteError("Invalid frontmatter: expected key: value pairs")
    return Note(doc=doc, body=body)


def _short(e: YAMLError) -> str:
    """One line from ruamel's long message: the problem and its line number."""
    if isinstance(e, MarkedYAMLError) and e.problem:
        line = f" (line {e.problem_mark.line + 1})" if e.problem_mark else ""
        return f"{e.problem}{line}"
    return str(e).splitlines()[0]


def note_data(note: Note) -> dict[str, object]:
    """Frontmatter as plain Python values (dict, list, str, int, float, bool, None)."""
    return {str(k): _plain(v) for k, v in note.doc.items()}


def _plain(v: object) -> object:
    if isinstance(v, Mapping):
        return {str(k): _plain(x) for k, x in v.items()}
    if isinstance(v, list):
        return [_plain(x) for x in v]
    if isinstance(v, str):
        return str(v)  # drops ruamel's quoted-string subclasses
    if isinstance(v, bool) or v is None:
        return v
    if isinstance(v, int):
        return int(v)
    if isinstance(v, float):
        return float(v)
    return v


def set_fields(note: Note, fields: Mapping[str, object]) -> None:
    """Set fields in place. Leave a key out to keep it as it is; `None` writes `null`."""
    for key, value in fields.items():
        note.doc[key] = value


def new_note(fields: Mapping[str, object], body: str = "") -> Note:
    """A new note with these fields, in this order."""
    note = Note(body=body)
    set_fields(note, fields)
    return note


def stringify_note(note: Note) -> str:
    """`---`, the YAML, `---`, then the body exactly as it was."""
    if not note.doc:
        return f"---\n---\n{note.body}"
    buf = StringIO()
    _yaml().dump(note.doc, buf)
    return f"---\n{buf.getvalue()}---\n{note.body}"
