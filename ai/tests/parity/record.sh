#!/bin/sh
# Re-record the golden files from the reference server. Needs Node and its dependencies installed.
set -e
: "${PERSONAL_OS_MCP_DIR:?set PERSONAL_OS_MCP_DIR to the personal-os-mcp checkout}"
export PERSONAL_OS_MCP_DIR
exec "$PERSONAL_OS_MCP_DIR/node_modules/.bin/tsx" "$(dirname "$0")/record.mts"
