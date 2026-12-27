"""Tool wiring: our tools have the same names, inputs and annotations as the reference server.

golden/manifest.json is recorded from the reference server (see record.sh). Clients call tools by
these names with these inputs, so they are the contract. Descriptions are free to differ.
"""

import json
from collections.abc import AsyncIterator
from pathlib import Path
from typing import Any

import pytest
from fastmcp import Client
from fastmcp.client import FastMCPTransport
from helpers import MakeCtx

from uros_ai.mcp_server import build_server
from uros_ai.vault_backend import VaultBackend

MANIFEST = json.loads((Path(__file__).parent / "golden" / "manifest.json").read_text())
# The parts of a JSON schema a client depends on. "title" and "default" are schema-library details.
KEPT = {"type", "enum", "items", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum"}


def prop(schema: dict[str, Any]) -> dict[str, Any]:
    """One parameter's schema. An optional field written as anyOf [X, null] counts as X."""
    alts = [a for a in schema.get("anyOf", []) if a != {"type": "null"}]
    if len(alts) == 1:
        schema = {**schema, **alts[0]}
    out = {k: v for k, v in schema.items() if k in KEPT}
    if "items" in out:
        out["items"] = prop(out["items"])
    return out


def inputs(schema: dict[str, Any]) -> dict[str, Any]:
    return {
        "properties": {name: prop(p) for name, p in schema.get("properties", {}).items()},
        "required": sorted(schema.get("required", [])),
    }


def hints(annotations: dict[str, Any] | None) -> dict[str, Any]:
    """Annotations that are set to true. A missing hint and a false one mean the same to a client."""
    return {k: v for k, v in (annotations or {}).items() if v is True}


@pytest.fixture
async def ours(make_ctx: MakeCtx) -> AsyncIterator[dict[str, Any]]:
    t = await make_ctx()
    async with Client[FastMCPTransport](build_server(VaultBackend(t.ctx))) as client:
        tools = await client.list_tools()
    yield {
        t.name: {
            "inputSchema": t.input_schema,
            "annotations": t.annotations.model_dump(by_alias=True) if t.annotations else None,
        }
        for t in tools
    }


def test_the_same_26_tools(ours: dict[str, Any]) -> None:
    assert sorted(ours) == sorted(t["name"] for t in MANIFEST)
    assert len(ours) == 26


@pytest.mark.parametrize("ref", MANIFEST, ids=lambda t: t["name"])
def test_same_inputs_and_annotations(ref: dict[str, Any], ours: dict[str, Any]) -> None:
    tool = ours[ref["name"]]
    assert inputs(tool["inputSchema"]) == inputs(ref["inputSchema"])
    assert hints(tool["annotations"]) == hints(ref["annotations"])
