"""Turn a backend call into an MCP tool result."""

import json
import logging
from collections.abc import Awaitable, Callable

from fastmcp.tools import ToolResult
from mcp.types import TextContent

from uros_ai.vault_backend.errors import UserError

logger = logging.getLogger(__name__)


def _text(text: str, *, is_error: bool = False) -> ToolResult:
    return ToolResult(content=[TextContent(type="text", text=text)], is_error=is_error)


async def run(call: Callable[[], Awaitable[object]]) -> ToolResult:
    """Await `call` and return its value as pretty JSON text.

    A UserError becomes an error result with its message, for Claude to read and fix the call.
    Any other exception is a bug: it is logged with its traceback to stderr, then returned the same way.
    The result has no structured content on purpose: one text block is what the client reads.
    """
    try:
        value = await call()
    except UserError as e:
        return _text(str(e), is_error=True)
    except Exception as e:
        logger.exception("unexpected error")
        return _text(str(e) or type(e).__name__, is_error=True)
    return _text(json.dumps(value, indent=2, ensure_ascii=False))
