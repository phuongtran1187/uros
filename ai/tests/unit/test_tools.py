import json
import logging
from collections.abc import AsyncIterator
from pathlib import Path

import pytest
from fastmcp import Client
from fastmcp.client import FastMCPTransport
from fastmcp.client.client import CallToolResult
from helpers import MakeCtx
from mcp.types import TextContent

from uros_ai.mcp_server import build_server, make_backend
from uros_ai.tools.result import run
from uros_ai.vault_backend import VaultBackend
from uros_ai.vault_backend.errors import UserError

McpClient = Client[FastMCPTransport]  # a client connected in memory

TOOLS = {
    "add_account",
    "list_accounts",
    "update_account",
    "add_transaction",
    "update_transaction",
    "delete_transaction",
    "list_transactions",
    "finance_summary",
    "add_transfer",
    "list_transfers",
    "delete_transfer",
    "add_subscription",
    "update_subscription",
    "list_subscriptions",
    "record_subscription_payment",
    "create_habit",
    "archive_habit",
    "log_habit",
    "habit_status",
    "create_project",
    "update_project",
    "list_projects",
    "add_task",
    "update_task",
    "list_tasks",
    "today_overview",
}


@pytest.fixture
async def client(make_ctx: MakeCtx) -> AsyncIterator[McpClient]:
    """A client talking to the real server in memory (no subprocess, no stdio), on a temp vault."""
    t = await make_ctx()
    async with Client(build_server(VaultBackend(t.ctx))) as c:
        yield c


def text(result: CallToolResult) -> str:
    [block] = result.content
    assert isinstance(block, TextContent)
    return block.text


async def call(client: McpClient, tool: str, /, **args: object) -> CallToolResult:
    """`/` makes client and tool positional-only, so a tool argument called `name` does not clash."""
    return await client.call_tool(tool, args, raise_on_error=False)


async def test_lists_all_26_tools(client: McpClient) -> None:
    tools = {t.name: t for t in await client.list_tools()}
    assert set(tools) == TOOLS
    assert len(TOOLS) == 26
    assert tools["list_accounts"].annotations is not None
    assert tools["list_accounts"].annotations.read_only_hint is True
    assert tools["delete_transaction"].annotations is not None
    assert tools["delete_transaction"].annotations.destructive_hint is True
    read_only = {n for n, t in tools.items() if t.annotations and t.annotations.read_only_hint}
    destructive = {n for n, t in tools.items() if t.annotations and t.annotations.destructive_hint}
    assert read_only == {
        "list_accounts",
        "list_transactions",
        "finance_summary",
        "list_transfers",
        "list_subscriptions",
        "habit_status",
        "list_projects",
        "list_tasks",
        "today_overview",
    }
    assert destructive == {"delete_transaction", "delete_transfer"}
    assert all(t.output_schema is None for t in tools.values())


async def test_schemas_are_flat(client: McpClient) -> None:
    tools = {t.name: t.input_schema for t in await client.list_tools()}
    add = tools["add_transaction"]
    assert add["required"] == ["kind", "amount", "category", "account"]
    assert add["properties"]["amount"]["exclusiveMinimum"] == 0
    assert add["properties"]["memo"]["description"] == "Short description, e.g. 'lunch with team'"
    listing = tools["list_transactions"]["properties"]
    assert "from" in listing
    assert "from_" not in listing
    assert listing["limit"]["anyOf"][0] == {"exclusiveMinimum": 0, "maximum": 500, "type": "integer"}


async def test_add_then_list_accounts(client: McpClient) -> None:
    added = await call(client, "add_account", name="Ví Momo", opening_balance=200_000)
    assert not added.is_error
    # Pretty JSON, 2-space indent, "í" kept as is (not "\\u00ed"), whole numbers without ".0".
    assert text(added) == (
        "{\n"
        '  "path": "Finance/Accounts/Ví Momo.md",\n'
        '  "name": "Ví Momo",\n'
        '  "currency": "VND",\n'
        '  "opening_balance": 200000,\n'
        '  "archived": false\n'
        "}"
    )

    listed = json.loads(text(await call(client, "list_accounts")))
    assert [(a["name"], a["balance"]) for a in listed] == [("Ví Momo", 200000)]


async def test_from_alias_reaches_the_backend(client: McpClient) -> None:
    await call(client, "add_account", name="Cash")
    for date in ("2026-11-01", "2026-11-20"):
        await call(client, "add_transaction", kind="expense", amount=10_000, category="Food", account="Cash", date=date)
    result = json.loads(text(await call(client, "list_transactions", **{"from": "2026-11-10"})))
    assert [t["date"] for t in result["transactions"]] == ["2026-11-20"]


async def test_transfer_and_subscription_tools(client: McpClient) -> None:
    await call(client, "add_account", name="ACB")
    await call(client, "add_account", name="Visa")
    moved = await call(client, "add_transfer", **{"from": "ACB", "to": "Visa", "amount": 500_000})
    assert json.loads(text(moved))["from"] == "ACB"  # "from" on the way in and on the way out

    await call(
        client,
        "add_subscription",
        name="Claude",
        amount=500_000,
        account="Visa",
        category="Bills",
        next_due="2026-12-03",
    )
    paid = json.loads(text(await call(client, "record_subscription_payment", name="claude", date="2026-12-03")))
    assert (paid["previous_next_due"], paid["next_due"]) == ("2026-12-03", "2027-01-03")
    listed = json.loads(text(await call(client, "list_subscriptions", due_within_days=60)))
    assert (listed["active_count"], listed["subscriptions"][0]["paid_count"]) == (1, 1)

    bad = await call(
        client, "add_subscription", name="X", amount=1, account="Visa", category="Bills", next_due="x", cycle="weekly"
    )
    assert bad.is_error  # "weekly" is not a cycle: rejected by the schema
    assert "monthly" in text(bad)


async def test_habit_project_and_overview_tools(client: McpClient) -> None:
    await call(client, "create_habit", name="Exercise")
    logged = json.loads(text(await call(client, "log_habit", habits=["exercise"])))
    assert (logged["path"], logged["changed"]) == ("Daily/2026/2026-11-29.md", True)
    status = json.loads(text(await call(client, "habit_status", **{"from": "2026-11-29"})))
    assert status["period"] == {"from": "2026-11-29", "to": "2026-11-29"}

    await call(client, "create_project", name="Personal OS")
    await call(client, "add_task", title="Ship it", project="personal os", due="2026-11-29", priority="high")
    tasks = json.loads(text(await call(client, "list_tasks", status="open")))
    assert [(t["title"], t["project"]) for t in tasks] == [("Ship it", "Personal OS")]

    overview = json.loads(text(await call(client, "today_overview")))
    assert [t["title"] for t in overview["tasks_due_today"]] == ["Ship it"]
    assert overview["habits_done"] == ["Exercise"]

    bad = await call(client, "update_task", task="Ship it", status="blocked")
    assert bad.is_error  # not a task status: rejected by the schema
    assert "todo" in text(bad)


async def test_user_error_is_an_error_result(client: McpClient) -> None:
    await call(client, "add_account", name="Cash")
    result = await call(client, "add_transaction", kind="expense", amount=1, category="Nope", account="Cash")
    assert result.is_error
    assert text(result).startswith('Unknown expense category "Nope". Valid: Food,')


async def test_bad_input_is_rejected_before_the_backend(client: McpClient) -> None:
    result = await call(client, "add_transaction", kind="expense", amount=-5, category="Food", account="Cash")
    assert result.is_error
    assert "greater than 0" in text(result)


async def test_run_logs_unexpected_errors_only(caplog: pytest.LogCaptureFixture) -> None:
    async def user_mistake() -> object:
        raise UserError("bad input")

    async def bug() -> object:
        raise KeyError("oops")

    with caplog.at_level(logging.ERROR):
        mistake = await run(user_mistake)
        assert caplog.records == []
        crash = await run(bug)
    assert (mistake.is_error, crash.is_error) == (True, True)
    assert mistake.content == [TextContent(type="text", text="bad input")]
    assert [r.message for r in caplog.records] == ["unexpected error"]
    assert caplog.records[0].exc_info is not None


def test_missing_vault_exits_with_a_message(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    missing = tmp_path / "nope"
    with pytest.raises(SystemExit) as exit_info:
        make_backend({"PERSONAL_OS_VAULT": str(missing)})
    assert exit_info.value.code == 1
    out, err = capsys.readouterr()
    assert out == ""
    assert err == f"[personal-os] vault not found: {missing} (set PERSONAL_OS_VAULT)\n"


def test_unset_vault_exits_with_a_message(capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit) as exit_info:
        make_backend({})
    assert exit_info.value.code == 1
    assert capsys.readouterr().err == "[personal-os] PERSONAL_OS_VAULT is not set: point it at the vault folder\n"


def test_unknown_backend_exits(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit):
        make_backend({"UROS_BACKEND": "go", "PERSONAL_OS_VAULT": str(tmp_path)})
    assert capsys.readouterr().err == '[personal-os] unknown UROS_BACKEND "go" (choose: vault)\n'


def test_make_backend_gives_the_vault_backend(tmp_path: Path) -> None:
    backend = make_backend({"PERSONAL_OS_VAULT": str(tmp_path)})
    assert isinstance(backend, VaultBackend)
