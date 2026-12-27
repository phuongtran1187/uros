import asyncio
from pathlib import Path

import pytest

from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.vault import store
from uros_ai.vault_backend.vault.frontmatter import new_note
from uros_ai.vault_backend.vault.store import Vault


@pytest.fixture
def vault(tmp_path: Path) -> Vault:
    (tmp_path / "Tasks").mkdir()
    return Vault(tmp_path)


def files(folder: Path) -> list[str]:
    return sorted(p.name for p in folder.iterdir())


async def test_writes_atomically_refuses_overwrite_on_create_trashes(vault: Vault) -> None:
    await vault.create("Tasks/a.md", new_note({"status": "todo"}))
    with pytest.raises(UserError, match=r"^Already exists: Tasks/a.md$"):
        await vault.create("Tasks/a.md", new_note({}))
    assert files(vault.root / "Tasks") == ["a.md"]  # no temp files left behind

    assert await vault.free_path("Tasks", "a") == "Tasks/a 2.md"
    assert await vault.trash("Tasks/a.md") == ".trash/a.md"
    assert not await vault.exists("Tasks/a.md")
    assert (vault.root / ".trash/a.md").read_text() == "---\nstatus: todo\n---\n"


async def test_scan_reports_invalid_notes_instead_of_failing(vault: Vault) -> None:
    (vault.root / "Tasks/bad.md").write_text("---\nfoo: [unclosed\n---\n")
    (vault.root / "Tasks/good.md").write_text("---\nstatus: todo\n---\n")
    result = await vault.scan("Tasks")
    assert [r.name for r in result.records] == ["good"]
    assert result.records[0].data == {"status": "todo"}
    assert [s.path for s in result.skipped] == ["Tasks/bad.md"]
    assert result.skipped[0].reason.startswith("Invalid frontmatter:")


async def test_read_and_write_round_trip(vault: Vault) -> None:
    await vault.write("Tasks/sub/x.md", new_note({"a": 1}, "Body\n"))  # creates the folder
    record = await vault.read("Tasks/sub/x.md")
    assert (record.path, record.name, record.data) == ("Tasks/sub/x.md", "x", {"a": 1})
    assert record.note.body == "Body\n"


async def test_write_replaces_existing_file(vault: Vault) -> None:
    await vault.write_text("Tasks/a.md", "old")
    await vault.write_text("Tasks/a.md", "new")
    assert await vault.read_text("Tasks/a.md") == "new"
    assert files(vault.root / "Tasks") == ["a.md"]


async def test_line_endings_are_kept(vault: Vault) -> None:
    (vault.root / "Tasks/win.md").write_bytes(b"---\r\na: 1\r\n---\r\nbody\r\n")
    text = await vault.read_text("Tasks/win.md")
    assert text == "---\r\na: 1\r\n---\r\nbody\r\n"  # Python's default would turn \r\n into \n
    await vault.write_text("Tasks/copy.md", text)
    assert (vault.root / "Tasks/copy.md").read_bytes() == b"---\r\na: 1\r\n---\r\nbody\r\n"


async def test_failed_write_leaves_no_temp_file(vault: Vault, monkeypatch: pytest.MonkeyPatch) -> None:
    def broken_replace(src: object, dst: object) -> None:
        raise OSError("disk full")

    monkeypatch.setattr("uros_ai.vault_backend.vault.store.os.replace", broken_replace)
    with pytest.raises(OSError, match="disk full"):
        await vault.write_text("Tasks/a.md", "x")
    assert files(vault.root / "Tasks") == []


async def test_read_errors(vault: Vault) -> None:
    with pytest.raises(UserError, match=r"^Not found: Tasks/nope.md$"):
        await vault.read_text("Tasks/nope.md")
    with pytest.raises(UserError, match=r"^Path is outside the vault: "):
        await vault.read_text("../secret.md")


async def test_read_times_out(vault: Vault, monkeypatch: pytest.MonkeyPatch) -> None:
    (vault.root / "Tasks/slow.md").write_text("x")

    async def slow_to_thread(*args: object, **kwargs: object) -> str:
        await asyncio.sleep(1)
        return "never"

    monkeypatch.setattr(store, "READ_TIMEOUT_S", 0.05)
    monkeypatch.setattr("uros_ai.vault_backend.vault.store.asyncio.to_thread", slow_to_thread)
    with pytest.raises(UserError, match=r"^Reading Tasks/slow.md took over 0.05 s"):
        await vault.read_text("Tasks/slow.md")


async def test_rename(vault: Vault) -> None:
    await vault.write_text("Tasks/a.md", "A")
    await vault.write_text("Tasks/b.md", "B")
    with pytest.raises(UserError, match=r"^Already exists: Tasks/b.md$"):
        await vault.rename("Tasks/a.md", "Tasks/b.md")
    with pytest.raises(UserError, match=r"^Not found: Tasks/zzz.md$"):
        await vault.rename("Tasks/zzz.md", "Tasks/c.md")

    await vault.rename("Tasks/a.md", "Done/c.md")  # creates the folder
    assert await vault.read_text("Done/c.md") == "A"
    assert not await vault.exists("Tasks/a.md")


async def test_case_only_rename(vault: Vault) -> None:
    await vault.write_text("Tasks/shopping.md", "x")
    await vault.rename("Tasks/shopping.md", "Tasks/Shopping.md")
    assert files(vault.root / "Tasks") == ["Shopping.md"]  # really renamed, no temp left


async def test_trash_picks_a_free_name(vault: Vault) -> None:
    await vault.write_text(".trash/a.md", "old")
    await vault.write_text("Tasks/a.md", "new")
    assert await vault.trash("Tasks/a.md") == ".trash/a 2.md"
    with pytest.raises(UserError, match=r"^Not found: Tasks/a.md$"):
        await vault.trash("Tasks/a.md")


async def test_list_notes(vault: Vault) -> None:
    for rel in ["Tasks/b.md", "Tasks/a.md", "Tasks/sub/c.md", "Tasks/.hidden.md", "Tasks/.x/d.md", "Tasks/e.txt"]:
        await vault.write_text(rel, "")
    assert await vault.list_notes("Tasks") == ["Tasks/a.md", "Tasks/b.md", "Tasks/sub/c.md"]
    assert await vault.list_notes("Missing") == []
