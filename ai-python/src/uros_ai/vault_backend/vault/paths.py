import os
import posixpath
import re
import unicodedata
from pathlib import Path

from uros_ai.vault_backend.errors import UserError

BANNED_CHARS = re.compile(r'[\\/:*?"<>|#^\[\]]')  # Obsidian/iCloud reject these
WHITESPACE = re.compile(r"\s+")
LEADING_DOTS = re.compile(r"^\.+")
COMBINING_MARKS = re.compile(r"[\u0300-\u036f]")  # accents split off by NFD
NOT_SLUG = re.compile(r"[^a-z0-9]+")
EDGE_DASHES = re.compile(r"^-+|-+\Z")  # \Z = true end; $ also matches before a final \n
WIKI_LINK = re.compile(r"\[\[([^\]|]+)(?:\|[^\]]*)?\]\]")


def resolve_in_vault(root: str | Path, rel: str) -> Path:
    """Resolve a vault-relative path; reject anything that escapes the vault root.

    Pure string math: `..` is collapsed but symlinks are not followed
    (unlike Path.resolve), so a symlinked vault root still works.
    """
    if os.path.isabs(rel):
        raise UserError(f"Path must be relative to the vault: {rel}")
    abs_path = os.path.abspath(os.path.join(root, rel))
    back = os.path.relpath(abs_path, root)
    if back == "." or back.startswith("..") or os.path.isabs(back):
        raise UserError(f"Path is outside the vault: {rel}")
    return Path(abs_path)


def is_note_in(rel: str, folder: str) -> bool:
    """True when a vault-relative path names a .md note inside `folder`.

    The path must already be normal: "Tasks/../x.md" is rejected, not resolved.
    """
    norm = posixpath.normpath(rel.replace("\\", "/"))
    return norm == rel and norm.startswith(f"{folder}/") and norm.endswith(".md")


def to_vault_rel(root: str | Path, abs_path: str | Path) -> str:
    """Vault-relative path with forward slashes (stable across platforms)."""
    rel = os.path.relpath(abs_path, root)
    return "" if rel == "." else rel.replace(os.sep, "/")


def safe_file_name(name: str) -> str:
    """Readable file name: keeps Vietnamese and spaces, drops characters Obsidian/iCloud reject."""
    clean = BANNED_CHARS.sub(" ", name)
    clean = WHITESPACE.sub(" ", clean).strip()
    clean = LEADING_DOTS.sub("", clean)
    clean = clean[:120].strip()
    if not clean:
        raise UserError(f'"{name}" is not a usable name')
    return clean


def slugify(s: str) -> str:
    """ASCII slug for keys and file-name suffixes ("Đọc sách" -> "doc-sach")."""
    s = unicodedata.normalize("NFD", s)
    s = COMBINING_MARKS.sub("", s)
    s = s.replace("đ", "d").replace("Đ", "d")
    s = NOT_SLUG.sub("-", s.lower())
    s = EDGE_DASHES.sub("", s)
    return s[:50]


def wiki_link(folder: str, name: str) -> str:
    """Wikilink stored in frontmatter: "[[Folder/Name|Name]]"."""
    return f"[[{folder}/{name}|{name}]]"


def link_target(value: object) -> str | None:
    """Note name from "[[Folder/Name|Alias]]", "[[Name]]" or a plain "Name"."""
    if not isinstance(value, str) or not value.strip():
        return None
    text = value.strip()
    m = WIKI_LINK.fullmatch(text)
    target = m.group(1) if m else text
    # rstrip so "Folder/Name/" gives "Name", not "".
    return posixpath.basename(target.rstrip("/")).removesuffix(".md")
