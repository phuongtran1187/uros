#!/bin/sh
# Re-record the golden files from the reference server. Needs Node and its dependencies installed.
set -e
REF="${PERSONAL_OS_MCP_DIR:-$HOME/Working/AnhPhuong/personal-os-mcp}"
exec "$REF/node_modules/.bin/tsx" "$(dirname "$0")/record.mts"
