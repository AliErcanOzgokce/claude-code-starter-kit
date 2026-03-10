#!/usr/bin/env bash
#
# Claude Code Hook: Lint files after Claude writes or edits them.
#
# WHY: Catch lint errors immediately after Claude modifies a file, so it
# can fix them in the same turn rather than leaving broken code behind.
# This is a PostToolUse hook — it provides feedback but doesn't block.
#
# Hook type: PostToolUse (Write, Edit)
# Always exits 0 (non-blocking). Feedback goes to stderr for Claude to see.
#
# Configuration: Set CCKIT_LINT_COMMAND to override auto-detection.

set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | python3 -c "import sys,json; print(json.load(sys.stdin).get('tool_input',{}).get('file_path',''))" 2>/dev/null || echo "")

if [ -z "$FILE_PATH" ] || [ ! -f "$FILE_PATH" ]; then
  exit 0
fi

# Determine the appropriate linter based on file extension
EXT="${FILE_PATH##*.}"
LINT_CMD="${CCKIT_LINT_COMMAND:-}"

if [ -z "$LINT_CMD" ]; then
  case "$EXT" in
    ts|tsx|js|jsx|mjs|cjs)
      if [ -f "node_modules/.bin/eslint" ]; then
        LINT_CMD="npx eslint --no-warn-ignored"
      elif command -v biome >/dev/null 2>&1; then
        LINT_CMD="biome check"
      fi
      ;;
    py)
      if command -v ruff >/dev/null 2>&1; then
        LINT_CMD="ruff check"
      elif command -v flake8 >/dev/null 2>&1; then
        LINT_CMD="flake8"
      fi
      ;;
    rs)
      LINT_CMD="cargo clippy --message-format short --"
      ;;
    go)
      LINT_CMD="golangci-lint run"
      ;;
    sh|bash)
      if command -v shellcheck >/dev/null 2>&1; then
        LINT_CMD="shellcheck"
      fi
      ;;
  esac
fi

# No linter found — skip silently
if [ -z "$LINT_CMD" ]; then
  exit 0
fi

# Run the linter on the specific file
LINT_OUTPUT=$($LINT_CMD "$FILE_PATH" 2>&1) || true

if [ -n "$LINT_OUTPUT" ]; then
  echo "Lint issues in ${FILE_PATH}:" >&2
  echo "$LINT_OUTPUT" >&2
fi

exit 0
