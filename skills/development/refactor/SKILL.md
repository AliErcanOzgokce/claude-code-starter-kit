---
name: refactor
description: Refactor code for better readability, maintainability, and structure. Extract functions, reduce duplication, improve naming, simplify complex logic.
allowed-tools:
  - Read
  - Write
  - Edit
  - Grep
  - Glob
  - Bash
---

# Refactor

Refactor the specified code while preserving exact behavior.

## Rules

1. **Never change behavior** — refactoring is restructuring, not fixing bugs or adding features
2. **One refactoring at a time** — don't combine rename + extract + restructure in one edit
3. **Verify tests pass** after each change — run the test suite between refactoring steps
4. **Preserve the public API** — internal changes are fine, but exports/interfaces stay the same

## Refactoring Catalog

Apply these techniques as appropriate:

- **Extract function**: Move a block of code into a named function when it does a distinct thing
- **Inline**: Replace a function/variable that adds no clarity with its body/value
- **Rename**: Make names describe purpose, not implementation (`data` → `userProfiles`)
- **Remove duplication**: Extract shared logic, but only when 3+ copies exist (rule of three)
- **Simplify conditionals**: Replace nested if/else with early returns or guard clauses
- **Decompose class**: Split a class doing multiple things into focused classes
- **Replace magic values**: Extract unnamed constants into well-named constants

## Process

1. Read the target code and its tests
2. Identify the specific refactoring opportunities
3. Present a plan: what will change and why
4. Apply changes incrementally, running tests between steps
5. Show a before/after summary

## Output Format

For each refactoring step:
```
### Step N: [technique] in [file]
**Why**: [specific reason this improves the code]
**Before**: [relevant code snippet]
**After**: [refactored code snippet]
**Tests**: [pass/fail status]
```

## Example Invocation

```
/refactor src/services/payment.ts
/refactor the UserProfile component — it's too long
```
