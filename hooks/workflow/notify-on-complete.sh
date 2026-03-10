#!/usr/bin/env bash
#
# Claude Code Hook: Send a notification when Claude finishes a task.
#
# WHY: When running long tasks, you may switch to another window. This hook
# sends a system notification so you know Claude is done and waiting.
# Works on macOS (osascript), Linux (notify-send), and WSL.
#
# Hook type: Stop
# Always exits 0 (non-blocking).

set -euo pipefail

TITLE="Claude Code"
MESSAGE="Task completed. Claude is waiting for input."

# macOS
if command -v osascript >/dev/null 2>&1; then
  osascript -e "display notification \"${MESSAGE}\" with title \"${TITLE}\"" 2>/dev/null || true
  exit 0
fi

# Linux with notify-send
if command -v notify-send >/dev/null 2>&1; then
  notify-send "$TITLE" "$MESSAGE" 2>/dev/null || true
  exit 0
fi

# WSL — use PowerShell for Windows toast notification
if grep -qi microsoft /proc/version 2>/dev/null; then
  powershell.exe -Command "
    [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
    [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null
    \$template = @\"
    <toast>
      <visual><binding template='ToastGeneric'>
        <text>$TITLE</text>
        <text>$MESSAGE</text>
      </binding></visual>
    </toast>
\"@
    \$xml = New-Object Windows.Data.Xml.Dom.XmlDocument
    \$xml.LoadXml(\$template)
    [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('Claude Code').Show(\$xml)
  " 2>/dev/null || true
  exit 0
fi

exit 0
