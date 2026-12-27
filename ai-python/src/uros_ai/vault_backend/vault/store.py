"""All file I/O on the vault: read, atomic write, create, rename, trash, list, scan.

File calls block, so each one runs in a worker thread (`asyncio.to_thread`)
and the event loop stays free for other tool calls.
"""

import asyncio
import os
import posixpath
import secrets
from dataclasses import dataclass, field
from pathlib import Path

from uros_ai.vault_backend.errors import UserError
from uros_ai.vault_backend.vault.frontmatter import Note, note_data, parse_note, stringify_note
from uros_ai.vault_backend.vault.paths import resolve_in_vault, to_vault_rel

READ_TIMEOUT_S = 10


@dataclass
class VaultRecord:
    """One note read from the vault."""

    path: str  # vault-relative, e.g. "Tasks/a.md"
    name: str  # file name without .md, e.g. "a"
    note: Note
    data: dict[str, object]


@dataclass
class Skipped:
    """A note `scan` could not read, and why."""

    path: str
    reason: str


@dataclass
class ScanResult:
    records: list[VaultRecord] = field(default_factory=list)
    skipped: list[Skipped] = field(default_factory=list)


def _tmp_name(path: Path) -> Path:
    """Hidden temp file next to `path`: ".a.md.1f2e3d4c.tmp"."""
    return path.with_name(f".{path.name}.{secrets.token_hex(4)}.tmp")


def _write_atomic(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = _tmp_name(path)
    try:
        tmp.write_text(text, encoding="utf-8", newline="")  # newline="": write \n and \r\n as given
        os.replace(tmp, path)  # atomic: readers see the old file or the new one, never half
    except BaseException:
        tmp.unlink(missing_ok=True)
        raise


def _move(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    os.replace(src, dst)


def _walk_notes(folder: Path) -> list[Path]:
    """Every .md file under `folder`, skipping hidden files and folders."""
    found = []
    for dirpath, dirnames, filenames in os.walk(folder):
        dirnames[:] = [d for d in dirnames if not d.startswith(".")]  # don't go into .obsidian etc.
        found += [Path(dirpath, f) for f in filenames if f.endswith(".md") and not f.startswith(".")]
    return found


class Vault:
    """The Obsidian vault on disk. Every path you pass in is vault-relative ("Tasks/a.md")."""

    def __init__(self, root: str | Path) -> None:
        self.root = Path(root)

    def abs(self, rel: str) -> Path:
        """Absolute path for `rel`; raises UserError if it would leave the vault."""
        return resolve_in_vault(self.root, rel)

    async def exists(self, rel: str) -> bool:
        return await asyncio.to_thread(self.abs(rel).exists)

    async def read_text(self, rel: str) -> str:
        """Raw text of any vault file (notes, .base, .obsidian/*.json)."""
        path = self.abs(rel)
        try:
            async with asyncio.timeout(READ_TIMEOUT_S):
                # newline="": keep \r\n as it is, so a rewrite doesn't change line endings
                return await asyncio.to_thread(path.read_text, encoding="utf-8", newline="")
        except FileNotFoundError:
            raise UserError(f"Not found: {rel}") from None
        except TimeoutError:
            raise UserError(
                f"Reading {rel} took over {READ_TIMEOUT_S} s (iCloud may still be downloading it). Try again."
            ) from None

    async def read(self, rel: str) -> VaultRecord:
        note = parse_note(await self.read_text(rel))
        name = posixpath.basename(rel).removesuffix(".md")
        return VaultRecord(path=rel, name=name, note=note, data=note_data(note))

    async def write_text(self, rel: str, text: str) -> None:
        """Atomic write: temp file in the same folder, then replace the target."""
        await asyncio.to_thread(_write_atomic, self.abs(rel), text)

    async def write(self, rel: str, note: Note) -> None:
        await self.write_text(rel, stringify_note(note))

    async def create(self, rel: str, note: Note) -> None:
        """Write a new note; fails instead of overwriting."""
        if await self.exists(rel):
            raise UserError(f"Already exists: {rel}")
        await self.write(rel, note)

    async def rename(self, src: str, dst: str) -> None:
        """Rename a note; fails instead of overwriting. Links in other notes are not rewritten."""
        if not await self.exists(src):
            raise UserError(f"Not found: {src}")
        # macOS ignores case, so for "a.md" → "A.md" the target already "exists": go via a temp name.
        case_only = src.lower() == dst.lower()
        if not case_only and await self.exists(dst):
            raise UserError(f"Already exists: {dst}")
        src_abs, dst_abs = self.abs(src), self.abs(dst)
        if case_only:
            tmp = _tmp_name(src_abs)
            await asyncio.to_thread(_move, src_abs, tmp)
            await asyncio.to_thread(_move, tmp, dst_abs)
        else:
            await asyncio.to_thread(_move, src_abs, dst_abs)

    async def free_path(self, folder: str, base: str, sep: str = " ") -> str:
        """First free path among "<base>.md", "<base> 2.md", "<base> 3.md", ..."""
        rel = f"{folder}/{base}.md"
        n = 2
        while await self.exists(rel):
            rel = f"{folder}/{base}{sep}{n}.md"
            n += 1
        return rel

    async def trash(self, rel: str) -> str:
        """Move a note into the vault's .trash folder (Obsidian's "move to vault trash")."""
        if not await self.exists(rel):
            raise UserError(f"Not found: {rel}")
        name = posixpath.basename(rel).removesuffix(".md")
        dest = await self.free_path(".trash", name)
        await asyncio.to_thread(_move, self.abs(rel), self.abs(dest))
        return dest

    async def list_notes(self, folder: str) -> list[str]:
        """Vault-relative paths of every .md note under `folder`, sorted. Missing folder: []."""
        paths = await asyncio.to_thread(_walk_notes, self.abs(folder))
        return sorted(to_vault_rel(self.root, p) for p in paths)

    async def scan(self, folder: str) -> ScanResult:
        """Read every note in a folder. Broken notes go to `skipped` instead of failing the scan."""
        paths = await self.list_notes(folder)
        results = await asyncio.gather(*(self.read(p) for p in paths), return_exceptions=True)
        scan = ScanResult()
        for path, result in zip(paths, results, strict=True):
            if isinstance(result, VaultRecord):
                scan.records.append(result)
            elif isinstance(result, Exception):
                scan.skipped.append(Skipped(path=path, reason=str(result)))
            else:
                raise result  # CancelledError, KeyboardInterrupt: never swallow those
        return scan
