#!/usr/bin/env bash
#
# Claude Code Hook: Save context checkpoint before compaction.
#
# WHY: When Claude's context window fills up and compaction occurs,
# conversation details are summarized and may lose nuance. This hook
# saves a snapshot of the current conversation state so you can
# review what was discussed if something seems lost post-compaction.
#
# Hook type: PreCompact
# Always exits 0 (non-blocking).

set -euo pipefail

CHECKPOINT_DIR="${CCKIT_CHECKPOINT_DIR:-$HOME/.claude/checkpoints}"
mkdir -p "$CHECKPOINT_DIR"

TIMESTAMP=$(date -u +"%Y-%m-%dT%H-%M-%SZ")

# Read the event from stdin
INPUT=$(cat)

# Save the pre-compaction event data
CHECKPOINT_FILE="${CHECKPOINT_DIR}/checkpoint-${TIMESTAMP}.json"

cat > "$CHECKPOINT_FILE" <<CHECKPOINT_EOF
{
  "timestamp": "${TIMESTAMP}",
  "event": "PreCompact",
  "note": "Context checkpoint before automatic compaction",
  "event_data": ${INPUT}
}
CHECKPOINT_EOF

echo "Context checkpoint saved: ${CHECKPOINT_FILE}" >&2

exit 0
