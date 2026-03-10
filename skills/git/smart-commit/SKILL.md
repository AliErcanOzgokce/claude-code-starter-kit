---
name: smart-commit
description: Generate a well-crafted git commit message from staged changes following Conventional Commits format. Analyzes diff to determine type, scope, and summary.
allowed-tools:
  - Bash
  - Read
  - Grep
---

# Smart Commit

Analyze the current staged changes and create a commit with a Conventional Commits message.

## Process

1. Run `git diff --cached --stat` to see what files changed
2. Run `git diff --cached` to read the actual changes
3. Run `git log --oneline -10` to match the repository's existing style
4. Determine the commit type and scope from the changes
5. Write a commit message following the format below
6. Show the message to the user for approval before committing

## Commit Message Format

```
<type>(<scope>): <summary in imperative mood, max 72 chars>

[optional body: what changed and WHY, wrapped at 72 chars]

[optional footer: breaking changes, issue references]
```

### Type Selection

| Type | Use when |
|------|----------|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, whitespace (no logic change) |
| `refactor` | Code restructuring (no behavior change) |
| `test` | Adding or updating tests |
| `chore` | Build, tooling, dependency updates |
| `perf` | Performance improvement |
| `ci` | CI/CD configuration |

### Scope Selection

Derive from the primary directory or module changed. Examples: `auth`, `api`, `ui`, `db`, `cli`.

### Rules

- **Imperative mood**: "add feature" not "added feature" or "adds feature"
- **No period** at the end of the summary line
- **Summary under 72 characters**
- **Body explains WHY**, not what (the diff shows what)
- **Reference issues** when applicable: `Closes #123`, `Fixes #456`
- If changes span multiple concerns, suggest splitting into multiple commits

## Output Format

Present the proposed commit message, then ask for confirmation:

```
Proposed commit:

  feat(auth): add OAuth2 login flow with Google provider

  Implements the full OAuth2 authorization code flow for Google accounts.
  Chose PKCE over implicit grant for security in the SPA context.

  Closes #142

Proceed with commit? [Y/n]
```

## Example Invocation

```
/smart-commit
/smart-commit Closes #42
```
