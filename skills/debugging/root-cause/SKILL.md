---
name: root-cause
description: Diagnose the root cause of a bug or error by systematically analyzing stack traces, logs, code paths, and state. Follows the scientific method for debugging.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# Root Cause Analysis

Systematically diagnose the root cause of a bug, error, or unexpected behavior.

## Process (Scientific Method)

1. **Observe**: Gather all available information
   - Error messages and stack traces
   - Steps to reproduce
   - When it started (recent commits? deploy? data change?)
   - Environment specifics (OS, versions, config)

2. **Hypothesize**: Form 2-3 possible explanations, ranked by likelihood

3. **Test**: For each hypothesis, identify a test that would confirm or eliminate it
   - Read the code path involved
   - Check recent git changes to related files: `git log --oneline -20 -- <path>`
   - Search for similar patterns: `grep -r "pattern" src/`
   - Check configuration and environment

4. **Diagnose**: Identify the root cause (not just the symptom)
   - The root cause is the earliest point where behavior diverged from intent
   - "The API returns 500" is a symptom; "the migration added a NOT NULL column without a default" is a root cause

5. **Recommend**: Propose a fix and prevention

## Output Format

```markdown
## Root Cause Analysis: [brief description]

### Symptoms
- [What was observed]

### Investigation
1. [Step taken] → [what was found]
2. [Step taken] → [what was found]
3. [Step taken] → [what was found]

### Root Cause
[Specific explanation of what went wrong and why]

### Recommended Fix
[Concrete code change or action]

### Prevention
[How to prevent this class of bug in the future]
```

## Rules

- **Don't jump to conclusions** — test hypotheses before declaring root cause
- **Trace from the error backwards**, not from assumptions forward
- **Check recent changes first** — most bugs are caused by recent changes
- **Distinguish symptoms from causes** — keep asking "but why?" until you hit the origin

## Example Invocation

```
/root-cause "Users getting 403 on the settings page since yesterday"
/root-cause TypeError: Cannot read properties of undefined
```
