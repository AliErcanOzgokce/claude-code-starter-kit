---
name: trace-error
description: Trace an error through the codebase from the stack trace to the source. Maps the full execution path and identifies where and why the error occurs.
allowed-tools:
  - Read
  - Grep
  - Glob
---

# Trace Error

Given an error message or stack trace, trace the full execution path through the codebase.

## Process

1. **Parse the error**: Extract the error type, message, and stack trace
2. **Start at the throw site**: Read the file and line where the error originates
3. **Walk the call stack**: For each frame, read the relevant code
4. **Map the data flow**: What data entered each function? Where did it go wrong?
5. **Identify the failure point**: The exact line where expectations diverged from reality

## Output Format

```markdown
## Error Trace: [error type and message]

### Execution Path

1. **[file:line]** `functionName()`
   - Input: [what was passed in]
   - Action: [what this function does at this point]

2. **[file:line]** `calledFunction()`
   - Input: [what was passed in]
   - Action: [what happens here]
   - **FAILURE**: [what went wrong and why]

### Data Flow
[How the problematic data traveled through the system]

### Fix Location
**File**: [file path]
**Line**: [line number]
**Issue**: [what's wrong]
**Fix**: [what to change]
```

## Rules

- **Read every file in the stack trace** — don't skip frames
- **Track the data**, not just the code — the bug is usually in the data
- **Show your work** — the trace itself is valuable for understanding

## Example Invocation

```
/trace-error "TypeError: Cannot read properties of undefined (reading 'map')"
/trace-error [paste stack trace]
```
