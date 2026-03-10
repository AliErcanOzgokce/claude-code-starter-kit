#!/usr/bin/env python3
"""
Claude Code Hook: Block access to .env and secret files.

WHY: Claude should never read, write, or execute commands that access
environment files containing secrets (API keys, database passwords, tokens).
Accidentally exposing these in conversation context is a security risk.

Hook type: PreToolUse (Bash, Read, Write, Edit)
Exit 0 = allow, Exit 2 = block
"""

import json
import re
import sys

# Patterns that indicate secret file access
SECRET_FILE_PATTERNS = [
    r"\.env($|\.\w+)",           # .env, .env.local, .env.production
    r"\.secret",                  # .secret files
    r"credentials\.json",         # GCP credentials
    r"service[_-]account.*\.json", # Service account keys
    r"\.pem$",                    # Private keys
    r"\.key$",                    # Private keys
    r"id_rsa",                    # SSH private keys
    r"id_ed25519",                # SSH private keys
    r"\.npmrc$",                  # npm auth tokens
    r"\.pypirc$",                 # PyPI auth tokens
    r"token\.json",               # OAuth tokens
]

COMPILED_PATTERNS = [re.compile(p, re.IGNORECASE) for p in SECRET_FILE_PATTERNS]


def contains_secret_path(text: str) -> str | None:
    """Check if text references a secret file. Returns the matched pattern or None."""
    for pattern in COMPILED_PATTERNS:
        match = pattern.search(text)
        if match:
            return match.group(0)
    return None


def main() -> None:
    try:
        event = json.load(sys.stdin)
    except (json.JSONDecodeError, EOFError):
        # If we can't parse the event, allow it (fail open)
        sys.exit(0)

    tool_name = event.get("tool_name", "")
    tool_input = event.get("tool_input", {})

    # Check different input fields depending on the tool
    fields_to_check = []

    if tool_name == "Bash":
        fields_to_check.append(tool_input.get("command", ""))
    elif tool_name in ("Read", "Write", "Edit"):
        fields_to_check.append(tool_input.get("file_path", ""))
    elif tool_name == "Glob":
        fields_to_check.append(tool_input.get("pattern", ""))

    for field in fields_to_check:
        matched = contains_secret_path(field)
        if matched:
            msg = (
                f"Blocked: access to secret file matching '{matched}'.\n"
                f"Claude Code should not read or modify files containing secrets.\n"
                f"If you need to reference environment variables, describe them "
                f"without reading the actual values."
            )
            print(msg, file=sys.stderr)
            sys.exit(2)

    sys.exit(0)


if __name__ == "__main__":
    main()
