# Workflow: Pull Request Review

Use Claude Code to thoroughly review pull requests.

## Quick Review

```bash
# Review the current PR
claude "Review this PR:
1. Run: gh pr diff
2. Read the changed files
3. Check for bugs, security issues, and performance problems
4. Verify tests exist for new behavior
5. Give me a summary with issues ranked by severity"
```

## Detailed Review

### 1. Understand the context

```
claude "What does this PR do?
- Read the PR description: gh pr view
- Read the PR diff: gh pr diff
- Check the linked issue if any
- Summarize the purpose and scope"
```

### 2. Check for correctness

```
claude "Review the PR diff for correctness:
- Logic errors, off-by-one, null handling
- Missing error handling
- Race conditions in async code
- Edge cases not covered
For each issue, cite the file and line."
```

### 3. Check for security

```
claude "Review the PR diff for security issues:
- Input validation on new endpoints
- SQL injection, XSS, command injection
- Authentication/authorization checks
- Secrets or credentials
- OWASP Top 10 issues"
```

### 4. Check tests

```
claude "Analyze test coverage for this PR:
- Are there tests for the new/changed behavior?
- Do tests cover error paths?
- Are edge cases tested?
- Run the tests and report results"
```

### 5. Leave review comments

```
claude "Based on your review, create a summary I can post as a PR comment.
Format:
## PR Review

### Summary
[1-2 sentences]

### Must Fix (blocking)
- [issue with file:line]

### Should Fix (non-blocking)
- [issue with file:line]

### Suggestions
- [optional improvements]

### Looks Good
- [what was done well]"
```

## Automated PR Review (GitHub Actions)

Add to `.github/workflows/pr-review.yml`:

```yaml
name: Claude PR Review
on:
  pull_request:
    types: [opened, synchronize]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Review PR
        run: |
          claude -p "Review the diff between ${{ github.event.pull_request.base.sha }} and HEAD. Focus on bugs, security, and missing tests. Be concise."
```

## Tips

- **Review the diff, not the full files** — focus on what changed, not pre-existing issues
- **Check the test plan** — does the PR description explain how to test?
- **Run it locally** if the changes are complex — reading code is not the same as running it
