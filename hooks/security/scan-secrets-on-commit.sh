#!/usr/bin/env bash
#
# Claude Code Hook: Scan for secrets before git commit.
#
# WHY: Prevent accidental commit of API keys, tokens, passwords, and other
# secrets. A leaked secret in git history is extremely difficult to fully
# remove and often leads to credential compromise.
#
# Hook type: PreToolUse (Bash) — matches git commit commands
# Exit 0 = allow, Exit 2 = block

set -euo pipefail

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | python3 -c "import sys,json; print(json.load(sys.stdin).get('tool_input',{}).get('command',''))" 2>/dev/null || echo "")

# Only check git commit commands
if ! echo "$COMMAND" | grep -qE "git\s+commit"; then
  exit 0
fi

# Get staged files
STAGED_FILES=$(git diff --cached --name-only 2>/dev/null || echo "")

if [ -z "$STAGED_FILES" ]; then
  exit 0
fi

FOUND_SECRETS=0
ISSUES=""

while IFS= read -r file; do
  # Skip binary files and files that don't exist
  [ -f "$file" ] || continue
  file -b --mime "$file" 2>/dev/null | grep -q "text/" || continue

  CONTENT=$(cat "$file" 2>/dev/null || echo "")

  # AWS Access Key ID (starts with AKIA)
  if echo "$CONTENT" | grep -qE "AKIA[0-9A-Z]{16}"; then
    ISSUES="${ISSUES}\n  ${file}: AWS Access Key ID detected"
    FOUND_SECRETS=1
  fi

  # Generic high-entropy secret patterns
  # API keys/tokens in assignment or JSON
  if echo "$CONTENT" | grep -qE "(api[_-]?key|api[_-]?secret|access[_-]?token|auth[_-]?token|secret[_-]?key)\s*[:=]\s*['\"][A-Za-z0-9+/=_-]{20,}['\"]"; then
    ISSUES="${ISSUES}\n  ${file}: Possible API key or token in assignment"
    FOUND_SECRETS=1
  fi

  # Private keys
  if echo "$CONTENT" | grep -qE "BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY"; then
    ISSUES="${ISSUES}\n  ${file}: Private key detected"
    FOUND_SECRETS=1
  fi

  # Connection strings with passwords
  if echo "$CONTENT" | grep -qE "(postgres|mysql|mongodb|redis)://[^:]+:[^@]+@"; then
    ISSUES="${ISSUES}\n  ${file}: Database connection string with credentials"
    FOUND_SECRETS=1
  fi

  # GitHub/GitLab tokens
  if echo "$CONTENT" | grep -qE "(ghp_[A-Za-z0-9]{36}|gho_[A-Za-z0-9]{36}|glpat-[A-Za-z0-9-]{20,})"; then
    ISSUES="${ISSUES}\n  ${file}: GitHub/GitLab personal access token"
    FOUND_SECRETS=1
  fi

  # Slack tokens
  if echo "$CONTENT" | grep -qE "xox[baprs]-[A-Za-z0-9-]+"; then
    ISSUES="${ISSUES}\n  ${file}: Slack token detected"
    FOUND_SECRETS=1
  fi

done <<< "$STAGED_FILES"

if [ "$FOUND_SECRETS" -eq 1 ]; then
  echo "Blocked: potential secrets found in staged files:" >&2
  echo -e "$ISSUES" >&2
  echo "" >&2
  echo "Actions:" >&2
  echo "  1. Remove the secrets and use environment variables instead" >&2
  echo "  2. Add the files to .gitignore if they should never be committed" >&2
  echo "  3. If these are false positives, commit manually in your terminal" >&2
  exit 2
fi

exit 0
