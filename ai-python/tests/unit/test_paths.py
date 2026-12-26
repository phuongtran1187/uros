import pytest

from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.vault.paths import (
    is_note_in,
    link_target,
    resolve_in_vault,
    safe_file_name,
    slugify,
    to_vault_rel,
    wiki_link,
)

# Most expected values were checked against the TS server, which wrote the existing notes.


@pytest.mark.parametrize("rel", ["../x.md", "a/../../x.md", "", ".", "a/..", "..foo.md"])
def test_resolve_in_vault_rejects_paths_outside(rel: str) -> None:
    with pytest.raises(UserError, match=r"^Path is outside the vault: "):
        resolve_in_vault("/v", rel)


def test_resolve_in_vault_rejects_absolute_paths() -> None:
    with pytest.raises(UserError, match=r"^Path must be relative to the vault: /etc/passwd$"):
        resolve_in_vault("/v", "/etc/passwd")


@pytest.mark.parametrize(
    ("root", "rel", "expected"),
    [
        ("/v", "Tasks/a.md", "/v/Tasks/a.md"),
        ("/v/", "Tasks/a.md", "/v/Tasks/a.md"),
        ("/v", "a/./b//c.md", "/v/a/b/c.md"),
        ("/v", "Tasks/../Tasks/a.md", "/v/Tasks/a.md"),
    ],
)
def test_resolve_in_vault(root: str, rel: str, expected: str) -> None:
    assert str(resolve_in_vault(root, rel)) == expected


@pytest.mark.parametrize(
    ("rel", "expected"),
    [
        ("Tasks/a.md", True),
        ("Tasks/sub/a.md", True),
        ("Tasks/../x.md", False),  # not normal: rejected, not resolved
        ("./Tasks/a.md", False),
        ("Tasks//a.md", False),
        ("Tasks\\a.md", False),
        ("Tasks/a.txt", False),
        ("TasksX/a.md", False),  # the "/" after the folder matters
    ],
)
def test_is_note_in(rel: str, expected: bool) -> None:
    assert is_note_in(rel, "Tasks") is expected


@pytest.mark.parametrize(
    ("root", "abs_path", "expected"),
    [
        ("/v", "/v/Tasks/a.md", "Tasks/a.md"),
        ("/v/", "/v/a/b.md", "a/b.md"),
        ("/v", "/v", ""),
    ],
)
def test_to_vault_rel(root: str, abs_path: str, expected: str) -> None:
    assert to_vault_rel(root, abs_path) == expected


@pytest.mark.parametrize(
    ("name", "expected"),
    [
        ('Fix: a/b "c" #1', "Fix a b c 1"),
        ("Tập thể dục", "Tập thể dục"),
        ("...hidden", "hidden"),
        ("  a   b  ", "a b"),
        ("a\tb\nc", "a b c"),
        ("x[[y]]^z", "x y z"),
        ("Đọc sách mỗi ngày " * 10, ("Đọc sách mỗi ngày " * 10)[:120].strip()),
    ],
)
def test_safe_file_name(name: str, expected: str) -> None:
    assert safe_file_name(name) == expected


@pytest.mark.parametrize("name", [" / ", "....", ""])
def test_safe_file_name_rejects_empty(name: str) -> None:
    with pytest.raises(UserError) as exc:
        safe_file_name(name)
    assert str(exc.value) == f'"{name}" is not a usable name'


@pytest.mark.parametrize(
    ("s", "expected"),
    [
        ("Đọc sách mỗi ngày", "doc-sach-moi-ngay"),
        ("ĐƯỜNG ĐI", "duong-di"),
        ("  Hello, World!  ", "hello-world"),
        ("Café ☕ 2026", "cafe-2026"),
        ("---a---", "a"),
        ("日本語", ""),
        ("Ðoan", "oan"),  # Ð (Icelandic eth) is not Đ, so it is dropped
        ("İstanbul", "istanbul"),
        ("ß straße", "stra-e"),
        ("Đọc sách mỗi ngày " * 10, "doc-sach-moi-ngay-doc-sach-moi-ngay-doc-sach-moi-n"),
    ],
)
def test_slugify(s: str, expected: str) -> None:
    assert slugify(s) == expected


def test_wiki_link() -> None:
    assert wiki_link("Finance/Accounts", "Cash") == "[[Finance/Accounts/Cash|Cash]]"


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("[[Finance/Accounts/Cash|Cash]]", "Cash"),
        ("[[Cash]]", "Cash"),
        ("Cash", "Cash"),
        (None, None),
        ("", None),
        ("  ", None),
        (42, None),
        ("[[Cash.md]]", "Cash"),
        ("Finance/Cash.md", "Cash"),
        ("[[a|b|c]]", "a"),
        ("[[Cash]] ", "Cash"),
        ("Cash/", "Cash"),
        ("[[a]]x", "[[a]]x"),  # not a full link: treated as a plain name
        ("[[]]", "[[]]"),
        ("a.md\n", "a"),  # strip() first, so the .md is at the end
        ("Notes/x.md.md", "x.md"),
    ],
)
def test_link_target(value: object, expected: str | None) -> None:
    assert link_target(value) == expected
