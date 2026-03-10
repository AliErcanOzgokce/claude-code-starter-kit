#!/usr/bin/env bash
#
# Claude Code Hook: Type-check TypeScript files after modification.
#
# WHY: Catch type errors immediately after Claude writes TypeScript code.
# Type errors cascade — catching them early prevents Claude from building
# on a broken foundation and producing more incorrect code.
#
# Hook type: PostToolUse (Write, Edit)
# Always exits 0 (non-blocking). Reports type errors as feedback.

set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | python3 -c "import sys,json; print(json.load(sys.stdin).get('tool_input',{}).get('file_path',''))" 2>/dev/null || echo "")

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

# Only check TypeScript files
case "$FILE_PATH" in
  *.ts|*.tsx) ;;
  *) exit 0 ;;
esac

# Find the nearest tsconfig.json
DIR=$(dirname "$FILE_PATH")
TSCONFIG=""
while [ "$DIR" != "/" ]; do
  if [ -f "$DIR/tsconfig.json" ]; then
    TSCONFIG="$DIR/tsconfig.json"
    break
  fi
  DIR=$(dirname "$DIR")
done

if [ -z "$TSCONFIG" ]; then
  exit 0
fi

# Run tsc on the specific file (check only, no emit)
TSC_OUTPUT=$(npx tsc --noEmit --project "$TSCONFIG" 2>&1) || true

# Filter output for just this file's errors
FILE_ERRORS=$(echo "$TSC_OUTPUT" | grep -F "$FILE_PATH" || true)

if [ -n "$FILE_ERRORS" ]; then
  echo "TypeScript errors in ${FILE_PATH}:" >&2
  echo "$FILE_ERRORS" >&2
fi

exit 0
