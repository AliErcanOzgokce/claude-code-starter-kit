#!/usr/bin/env bash
#
# Claude Code Hook: Block dangerous bash commands.
#
# WHY: Prevent accidental execution of destructive commands that could
# wipe files, drop databases, force-push to main, or kill critical processes.
# These commands should require explicit human confirmation outside of Claude.
#
# Hook type: PreToolUse (Bash)
# Exit 0 = allow, Exit 2 = block

set -euo pipefail

# Read the tool input JSON from stdin
INPUT=$(cat)
COMMAND=$(echo "$INPUT" | python3 -c "import sys,json; print(json.load(sys.stdin).get('tool_input',{}).get('command',''))" 2>/dev/null || echo "")

if [ -z "$COMMAND" ]; then
  exit 0
fi

# Patterns that indicate dangerous operations
# Each pattern includes a human-readable reason
declare -A DANGEROUS_PATTERNS=(
  ["rm -rf /"]="Recursive deletion of root filesystem"
  ["rm -rf ~"]="Recursive deletion of home directory"
  ["rm -rf \\."]="Recursive deletion of current directory"
  ["rm -rf \\*"]="Recursive deletion with wildcard"
  ["> /dev/sda"]="Direct write to disk device"
  ["mkfs\\."]="Filesystem formatting"
  ["dd if="]="Raw disk operations"
  [":(){ :|:& };:"]="Fork bomb"
  ["git push.*--force.*main"]="Force push to main branch"
  ["git push.*--force.*master"]="Force push to master branch"
  ["git push.*-f.*main"]="Force push to main branch"
  ["git push.*-f.*master"]="Force push to master branch"
  ["git reset --hard"]="Hard reset discards all changes"
  ["DROP DATABASE"]="Database deletion"
  ["DROP TABLE"]="Table deletion"
  ["TRUNCATE TABLE"]="Table data wipe"
  ["shutdown"]="System shutdown"
  ["reboot"]="System reboot"
  ["kill -9 1"]="Killing init process"
  ["chmod -R 777"]="Opening all permissions recursively"
  ["curl.*|.*sh"]="Piping remote script to shell"
  ["wget.*|.*sh"]="Piping remote script to shell"
  ["curl.*|.*bash"]="Piping remote script to shell"
  ["wget.*|.*bash"]="Piping remote script to shell"
)

COMMAND_LOWER=$(echo "$COMMAND" | tr '[:upper:]' '[:lower:]')

for pattern in "${!DANGEROUS_PATTERNS[@]}"; do
  if echo "$COMMAND_LOWER" | grep -qiE "$pattern"; then
    reason="${DANGEROUS_PATTERNS[$pattern]}"
    echo "Blocked: ${reason}." >&2
    echo "Command: ${COMMAND}" >&2
    echo "This command is too dangerous to run automatically." >&2
    echo "If you need to run it, do so manually in your terminal." >&2
    exit 2
  fi
done

exit 0
