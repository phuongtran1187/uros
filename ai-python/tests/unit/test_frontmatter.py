import pytest

from uros_ai.vault_backend.vault.frontmatter import (
    InvalidNoteError,
    new_note,
    note_data,
    parse_note,
    set_fields,
    stringify_note,
)


def test_round_trips_unknown_keys_comments_and_body() -> None:
    text = "---\n# mine\nfoo: 1\ntags:\n  - a\n---\n\nBody text\n"
    note = parse_note(text)
    set_fields(note, {"amount": 5})
    out = stringify_note(note)
    assert out == "---\n# mine\nfoo: 1\ntags:\n  - a\namount: 5\n---\n\nBody text\n"
    assert note_data(parse_note(out)) == {"foo": 1, "tags": ["a"], "amount": 5}


def test_handles_empty_and_missing_frontmatter() -> None:
    empty = parse_note("---\n---\nhello")
    set_fields(empty, {"a": 1})
    assert stringify_note(empty) == "---\na: 1\n---\nhello"
    assert parse_note("no fm").body == "no fm"
    assert note_data(parse_note("no fm")) == {}


def test_keeps_dates_as_plain_strings_and_quotes_wikilinks() -> None:
    out = stringify_note(new_note({"date": "2026-11-29", "account": "[[A|A]]"}))
    assert out == '---\ndate: 2026-11-29\naccount: "[[A|A]]"\n---\n'
    data = note_data(parse_note(out))
    assert data == {"date": "2026-11-29", "account": "[[A|A]]"}
    assert type(data["date"]) is str  # not datetime.date


def test_transaction_note_bytes() -> None:
    note = new_note(
        {
            "date": "2026-11-29",
            "kind": "expense",
            "amount": 85000,
            "currency": "VND",
            "fx_rate": 1,
            "fx_source": "base",
            "category": "Food",
            "account": "[[Finance/Accounts/Cash|Cash]]",
            "memo": "Ăn trưa",
        }
    )
    assert stringify_note(note) == (
        "---\n"
        "date: 2026-11-29\n"
        "kind: expense\n"
        "amount: 85000\n"
        "currency: VND\n"
        "fx_rate: 1\n"
        "fx_source: base\n"
        "category: Food\n"
        'account: "[[Finance/Accounts/Cash|Cash]]"\n'
        "memo: Ăn trưa\n"
        "---\n"
    )


def test_numbers_null_bools_and_lists() -> None:
    note = new_note(
        {
            "a": 12.5,
            "b": 0.1,
            "c": 25000.0,  # whole float → int
            "d": -3,
            "n": None,
            "t": True,
            "f": False,
            "empty": "",
            "sp": " x ",
            "list": ["a", "b"],
            "elist": [],
            "nested": ["[[A]]", "x: y"],
        }
    )
    assert stringify_note(note) == (
        "---\n"
        "a: 12.5\n"
        "b: 0.1\n"
        "c: 25000\n"
        "d: -3\n"
        "n: null\n"
        "t: true\n"
        "f: false\n"
        'empty: ""\n'
        'sp: " x "\n'
        "list:\n"
        "  - a\n"
        "  - b\n"
        "elist: []\n"
        "nested:\n"
        '  - "[[A]]"\n'
        '  - "x: y"\n'
        "---\n"
    )


@pytest.mark.parametrize(
    ("value", "written"),
    [
        ("123", '"123"'),  # would read back as a number
        ("1.5", '"1.5"'),
        ("true", '"true"'),
        ("null", '"null"'),
        ("~", '"~"'),
        ("yes", "yes"),  # YAML 1.2: only true/false are booleans
        ("no", "no"),
        ("on", "on"),
        ("0x1F", '"0x1F"'),
        ("1e3", '"1e3"'),
        ("-", '"-"'),
        (".inf", '".inf"'),
        ("0o17", '"0o17"'),
        ("012", '"012"'),
        ("a: b", '"a: b"'),
        ("a #b", '"a #b"'),
        ("#tag", '"#tag"'),
        ("@x", '"@x"'),
        ("- x", '"- x"'),
        ("[x]", '"[x]"'),
        ("{x}", '"{x}"'),
        ("x,y", "x,y"),
        ("*x", '"*x"'),
        ("&x", '"&x"'),
        ("!x", '"!x"'),
        ("%x", '"%x"'),
        ("|x", '"|x"'),
        (">x", '">x"'),
        ("'q'", "\"'q'\""),
        ('"q"', "'\"q\"'"),  # has " and no ': single quotes
        ("it's", "it's"),
        ('say "hi"', 'say "hi"'),
        ("`x`", '"`x`"'),
        ("?x", "?x"),
        ("x?", "x?"),
        ("2026-11-29T10:00:00", "2026-11-29T10:00:00"),
        ("2026-11-29 10:00", "2026-11-29 10:00"),
        ("10:30", "10:30"),
        ("2026-1-5", "2026-1-5"),
        ("😀 ok", "😀 ok"),
        ("Đọc sách mỗi ngày", "Đọc sách mỗi ngày"),
    ],
)
def test_string_quoting(value: str, written: str) -> None:
    out = stringify_note(new_note({"k": value}))
    assert out == f"---\nk: {written}\n---\n"
    assert note_data(parse_note(out)) == {"k": value}


def test_multiline_strings_use_a_block() -> None:
    out = stringify_note(new_note({"m1": "line1\nline2", "m2": "trail\n"}))
    assert out == "---\nm1: |-\n  line1\n  line2\nm2: |\n  trail\n---\n"
    assert note_data(parse_note(out)) == {"m1": "line1\nline2", "m2": "trail\n"}


def test_long_lines_are_not_folded() -> None:
    long = "word " * 40
    out = stringify_note(new_note({"long": long.strip()}))
    assert out.count("\n") == 3


def test_edit_keeps_user_formatting() -> None:
    text = "---\nstatus: active   # keep\nname: 'Old'\nlist: [a, b]\nquoted: \"x\"\n---\nBody\n"
    note = parse_note(text)
    assert note_data(note) == {"status": "active", "name": "Old", "list": ["a", "b"], "quoted": "x"}
    set_fields(note, {"status": "done", "new": "[[B|B]]"})
    # TS rewrote this as "status: done # keep" and "[ a, b ]"; we keep the user's spacing.
    assert stringify_note(note) == (
        '---\nstatus: done     # keep\nname: \'Old\'\nlist: [a, b]\nquoted: "x"\nnew: "[[B|B]]"\n---\nBody\n'
    )


def test_none_writes_null_and_left_out_keys_are_kept() -> None:
    note = parse_note("---\na: 1\nb: 2\n---\n")
    set_fields(note, {"b": None})
    assert stringify_note(note) == "---\na: 1\nb: null\n---\n"


def test_unquoted_date_in_a_note_is_read_as_a_string() -> None:
    note = parse_note("---\ndate: 2026-11-29\nbalance: 100\n---\n")
    assert note_data(note) == {"date": "2026-11-29", "balance": 100}
    set_fields(note, {"balance": 250.5})
    assert stringify_note(note) == "---\ndate: 2026-11-29\nbalance: 250.5\n---\n"


@pytest.mark.parametrize(
    ("text", "body"),
    [
        ("---\na: 1\n---\n\n\nTwo blank lines\n", "\n\nTwo blank lines\n"),  # only one newline is eaten
        ("---\r\na: 1\r\n---\r\nwin body\r\n", "win body\r\n"),  # Windows line endings
        ("---  \na: 1\n---  \nbody", "body"),  # spaces after ---
        ("---\na: 1\n---", ""),
    ],
)
def test_body_split(text: str, body: str) -> None:
    note = parse_note(text)
    assert note_data(note) == {"a": 1}
    assert note.body == body


def test_unclosed_frontmatter_is_all_body() -> None:
    text = "---\na: 1\nno close"
    note = parse_note(text)
    assert note_data(note) == {}
    assert note.body == text


@pytest.mark.parametrize(
    ("text", "message"),
    [
        ("---\nfoo: [unclosed\n---\n", "Invalid frontmatter: expected ',' or ']', but got '<stream end>' (line 2)"),
        ("---\n- a\n---\nbody", "Invalid frontmatter: expected key: value pairs"),
        ("---\njust text\n---\n", "Invalid frontmatter: expected key: value pairs"),
    ],
)
def test_invalid_frontmatter(text: str, message: str) -> None:
    with pytest.raises(InvalidNoteError) as exc:
        parse_note(text)
    assert str(exc.value) == message
