---
name: code-review
description: Review code changes for bugs, security issues, performance problems, and maintainability. Analyzes git diff or specified files with multi-perspective feedback.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# Code Review

Review the current code changes (staged, unstaged, or specified files) from multiple perspectives.

## Process

1. **Get the diff**: Run `git diff` for unstaged changes, or `git diff --cached` for staged changes. If the user specifies files, read those files directly.

2. **Analyze from four perspectives**:

   **Correctness**: Logic errors, off-by-one errors, null/undefined handling, race conditions, missing edge cases.

   **Security**: SQL injection, XSS, command injection, hardcoded secrets, insecure defaults, missing input validation.

   **Performance**: N+1 queries, unnecessary re-renders, missing indexes, O(n²) where O(n) is possible, large bundle imports.

   **Maintainability**: Unclear naming, missing types, duplicated logic, coupling, functions doing too many things.

3. **For each issue found**, provide:
   - File and line number
   - Severity: `critical` | `warning` | `suggestion`
   - What's wrong (specific, not vague)
   - How to fix it (concrete code example)

## Output Format

```markdown
## Code Review: [scope of review]

### Critical Issues
- **[file:line]** — [description]
  Fix: [concrete suggestion]

### Warnings
- **[file:line]** — [description]
  Fix: [concrete suggestion]

### Suggestions
- **[file:line]** — [description]
  Consider: [concrete suggestion]

### Summary
[1-2 sentence overall assessment]
```

## Example Invocation

```
/code-review                    # Review all unstaged changes
/code-review --staged           # Review staged changes
/code-review src/auth/          # Review specific directory
```
