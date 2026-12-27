import json
from pathlib import Path

import pytest
from ruamel.yaml import YAML

from uros_ai.vault_backend.scaffold.init_vault import init_vault, main
from uros_ai.vault_backend.scaffold.templates import VAULT_FILES


async def test_creates_scaffold_then_is_a_no_op_on_rerun(tmp_path: Path) -> None:
    first = await init_vault(tmp_path)
    assert len(first.created) == len(VAULT_FILES)

    second = await init_vault(tmp_path)
    assert second.created == []
    assert second.updated == []


async def test_scaffolds_subscriptions_folder_dashboard_template_and_date_types(tmp_path: Path) -> None:
    await init_vault(tmp_path)
    assert (tmp_path / "Finance/Subscriptions").is_dir()
    assert 'file.inFolder("Finance/Subscriptions")' in (tmp_path / "Dashboards/Subscriptions.base").read_text()
    assert "![[Dashboards/Subscriptions.base#Active]]" in (tmp_path / "Home.md").read_text()
    assert "cycle: monthly" in (tmp_path / "System/Templates/Subscription.md").read_text()
    types = json.loads((tmp_path / ".obsidian/types.json").read_text())["types"]
    assert types | {"next_due": "date", "started": "date", "cancelled_at": "date"} == types


async def test_never_overwrites_user_files_and_keeps_existing_config_values(tmp_path: Path) -> None:
    (tmp_path / ".obsidian").mkdir()
    (tmp_path / "Home.md").write_text("mine")
    (tmp_path / ".obsidian/core-plugins.json").write_text(json.dumps({"graph": True, "templates": False}))

    result = await init_vault(tmp_path)

    assert "Home.md" in result.skipped
    assert (tmp_path / "Home.md").read_text() == "mine"
    plugins = json.loads((tmp_path / ".obsidian/core-plugins.json").read_text())
    assert plugins == {"graph": True, "templates": False, "bases": True, "daily-notes": True, "properties": True}


@pytest.mark.parametrize("rel", [r for r in VAULT_FILES if r.endswith(".base")])
def test_every_base_file_is_valid_yaml(rel: str) -> None:
    assert YAML(typ="safe").load(VAULT_FILES[rel])


async def test_fails_clearly_when_the_vault_folder_is_missing(tmp_path: Path) -> None:
    with pytest.raises(FileNotFoundError, match="Create the vault in Obsidian first"):
        await init_vault(tmp_path / "nope")


def test_cli(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    main([str(tmp_path)])
    out = capsys.readouterr().out
    assert out.startswith(f"Vault: {tmp_path}\n")
    assert "  created  Home.md\n" in out

    with pytest.raises(SystemExit) as exc:
        main([str(tmp_path / "nope")])
    assert exc.value.code == 1
    assert "Vault folder not found" in capsys.readouterr().err


def test_cli_without_a_path_uses_the_env_var_or_asks_for_one(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.delenv("PERSONAL_OS_VAULT", raising=False)
    with pytest.raises(SystemExit) as exc:
        main([])
    assert exc.value.code == 1
    assert "set PERSONAL_OS_VAULT" in capsys.readouterr().err

    monkeypatch.setenv("PERSONAL_OS_VAULT", str(tmp_path))
    main([])
    assert capsys.readouterr().out.startswith(f"Vault: {tmp_path}\n")
