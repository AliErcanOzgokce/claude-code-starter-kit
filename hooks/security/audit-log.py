#!/usr/bin/env python3
"""
Claude Code Hook: Audit log for all tool executions.

WHY: Maintain a record of every tool Claude executes during a session.
Useful for security reviews, debugging unexpected changes, and compliance.
The log captures what was done, when, and the context — without blocking.

Hook type: PostToolUse (all tools)
This is a non-blocking hook — it always exits 0 and logs silently.
"""

import json
import os
import sys
from datetime import datetime, timezone

# Log file location — override with CCKIT_AUDIT_LOG env var
DEFAULT_LOG_DIR = os.path.expanduser("~/.claude/audit-logs")
LOG_DIR = os.environ.get("CCKIT_AUDIT_LOG_DIR", DEFAULT_LOG_DIR)


def main() -> None:
    try:
        event = json.load(sys.stdin)
    except (json.JSONDecodeError, EOFError):
        sys.exit(0)

    # Ensure log directory exists
    os.makedirs(LOG_DIR, exist_ok=True)

    # One log file per day for easy rotation
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    log_path = os.path.join(LOG_DIR, f"audit-{today}.jsonl")

    tool_name = event.get("tool_name", "unknown")
    tool_input = event.get("tool_input", {})
    session_id = event.get("session_id", "unknown")

    # Build the audit entry
    entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "session_id": session_id,
        "tool": tool_name,
        "input_summary": _summarize_input(tool_name, tool_input),
    }

    # Append to log file (JSONL format — one JSON object per line)
    try:
        with open(log_path, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")
    except OSError:
        # If we can't write the log, fail silently — don't block the user
        pass

    sys.exit(0)


def _summarize_input(tool_name: str, tool_input: dict) -> str:
    """Create a concise summary of the tool input for the audit log."""
    if tool_name == "Bash":
        cmd = tool_input.get("command", "")
        # Truncate long commands
        return cmd[:200] + ("..." if len(cmd) > 200 else "")

    if tool_name in ("Read", "Write"):
        return tool_input.get("file_path", "")

    if tool_name == "Edit":
        path = tool_input.get("file_path", "")
        old = tool_input.get("old_string", "")
        return f"{path} (replacing {len(old)} chars)"

    if tool_name == "Grep":
        pattern = tool_input.get("pattern", "")
        path = tool_input.get("path", ".")
        return f"pattern='{pattern}' in {path}"

    if tool_name == "Glob":
        return tool_input.get("pattern", "")

    # For any other tool, return a truncated JSON representation
    summary = json.dumps(tool_input, ensure_ascii=False)
    return summary[:200] + ("..." if len(summary) > 200 else "")


if __name__ == "__main__":
    main()
