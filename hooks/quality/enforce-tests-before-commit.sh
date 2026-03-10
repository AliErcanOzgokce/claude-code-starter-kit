#!/usr/bin/env bash
#
# Claude Code Hook: Enforce tests pass before git commit.
#
# WHY: Prevent committing code that breaks existing tests. Claude should
# run the test suite and verify it passes before creating a commit.
# This catches regressions early and maintains codebase health.
#
# Hook type: PreToolUse (Bash) — matches git commit commands
# Exit 0 = allow, Exit 2 = block
#
# Configuration: Set CCKIT_TEST_COMMAND to override the default test command.
# Default behavior: auto-detects from package.json, Makefile, or pyproject.toml.

set -euo pipefail

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | python3 -c "import sys,json; print(json.load(sys.stdin).get('tool_input',{}).get('command',''))" 2>/dev/null || echo "")

# Only intercept git commit commands
if ! echo "$COMMAND" | grep -qE "git\s+commit"; then
  exit 0
fi

# Allow --no-verify commits (user explicitly bypassing)
if echo "$COMMAND" | grep -qE "\-\-no-verify"; then
  exit 0
fi

# Detect the test command
TEST_CMD="${CCKIT_TEST_COMMAND:-}"

if [ -z "$TEST_CMD" ]; then
  if [ -f "package.json" ]; then
    # Check if test script exists and isn't the default "echo Error"
    HAS_TEST=$(python3 -c "
import json
with open('package.json') as f:
    pkg = json.load(f)
scripts = pkg.get('scripts', {})
test_cmd = scripts.get('test', '')
if test_cmd and 'echo' not in test_cmd and 'Error' not in test_cmd:
    print('yes')
" 2>/dev/null || echo "")
    if [ "$HAS_TEST" = "yes" ]; then
      TEST_CMD="npm test"
    fi
  elif [ -f "Makefile" ] && grep -q "^test:" Makefile 2>/dev/null; then
    TEST_CMD="make test"
  elif [ -f "pyproject.toml" ]; then
    TEST_CMD="python -m pytest"
  elif [ -f "Cargo.toml" ]; then
    TEST_CMD="cargo test"
  elif [ -f "go.mod" ]; then
    TEST_CMD="go test ./..."
  fi
fi

# If no test command found, allow the commit
if [ -z "$TEST_CMD" ]; then
  exit 0
fi

# Run tests
echo "Running tests before commit: ${TEST_CMD}" >&2
if eval "$TEST_CMD" >/dev/null 2>&1; then
  exit 0
else
  echo "Blocked: tests failed. Fix failing tests before committing." >&2
  echo "Test command: ${TEST_CMD}" >&2
  echo "Run the tests manually to see detailed output." >&2
  exit 2
fi
