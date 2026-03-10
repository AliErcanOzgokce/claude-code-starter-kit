---
name: pr-description
description: Generate a pull request title and description from the current branch's commits and changes. Includes summary, test plan, and reviewer guidance.
allowed-tools:
  - Bash
  - Read
  - Grep
  - Glob
---

# PR Description

Generate a pull request title and body from the current branch's changes.

## Process

1. Determine the base branch: `git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null || echo "main"`
2. Get all commits: `git log <base>..HEAD --oneline`
3. Get the full diff: `git diff <base>...HEAD --stat` and `git diff <base>...HEAD`
4. Analyze the changes to understand the purpose, scope, and impact
5. Generate the PR title and body

## Output Format

```markdown
## Title
<type>(<scope>): <short summary, under 70 chars>

## Body

### Summary
- [Bullet point 1: what changed and why]
- [Bullet point 2: another change]
- [Bullet point 3: if applicable]

### Changes
[Brief technical description of the approach taken]

### Test Plan
- [ ] [Specific test step 1]
- [ ] [Specific test step 2]
- [ ] [Verify no regressions in ...]

### Breaking Changes
[List any breaking changes, or "None"]

### Related Issues
[Closes #X, Fixes #Y, or "None"]
```

## Rules

- **Title under 70 characters**
- **Summary bullets**: lead with the user-visible change, not implementation details
- **Test plan**: concrete, actionable steps a reviewer can follow
- **No filler** — every line earns its place
- Look at ALL commits, not just the latest one

## Example Invocation

```
/pr-description
/pr-description --base develop
```
