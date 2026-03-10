#!/usr/bin/env bash
#
# Claude Code Hook: Auto-format files after Claude writes them.
#
# WHY: Ensure every file Claude touches matches the project's formatting
# rules. Rather than telling Claude to format, let the project's formatter
# handle it automatically — just like an IDE's "format on save."
#
# Hook type: PostToolUse (Write, Edit)
# Always exits 0 (non-blocking).
#
# Configuration: Set CCKIT_FORMAT_COMMAND to override auto-detection.

set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | python3 -c "import sys,json; print(json.load(sys.stdin).get('tool_input',{}).get('file_path',''))" 2>/dev/null || echo "")

if [ -z "$FILE_PATH" ] || [ ! -f "$FILE_PATH" ]; then
  exit 0
fi

EXT="${FILE_PATH##*.}"
FORMAT_CMD="${CCKIT_FORMAT_COMMAND:-}"

if [ -z "$FORMAT_CMD" ]; then
  # Try Prettier first (handles most web project files)
  if [ -f "node_modules/.bin/prettier" ]; then
    case "$EXT" in
      ts|tsx|js|jsx|json|css|scss|md|yaml|yml|html)
        FORMAT_CMD="npx prettier --write"
        ;;
    esac
  fi

  # Language-specific formatters
  if [ -z "$FORMAT_CMD" ]; then
    case "$EXT" in
      py)
        if command -v ruff >/dev/null 2>&1; then
          FORMAT_CMD="ruff format"
        elif command -v black >/dev/null 2>&1; then
          FORMAT_CMD="black"
        fi
        ;;
      rs)
        FORMAT_CMD="rustfmt"
        ;;
      go)
        FORMAT_CMD="gofmt -w"
        ;;
      tf)
        FORMAT_CMD="terraform fmt"
        ;;
    esac
  fi
fi

if [ -z "$FORMAT_CMD" ]; then
  exit 0
fi

# Format the file silently
$FORMAT_CMD "$FILE_PATH" >/dev/null 2>&1 || true

exit 0
