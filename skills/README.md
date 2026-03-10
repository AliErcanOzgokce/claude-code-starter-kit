# Skills

Skills extend Claude Code with reusable, invocable capabilities. Each skill is a `SKILL.md` file with YAML frontmatter and instructions.

## Available Skills

### Development

| Skill | Invocation | Purpose |
|-------|-----------|---------|
| Code Review | `/code-review` | Multi-perspective code review with severity levels |
| Refactor | `/refactor` | Behavior-preserving code restructuring |
| Add Tests | `/add-tests` | Generate comprehensive tests for existing code |
| Explain Code | `/explain-code` | Layered code explanation |

### Git

| Skill | Invocation | Purpose |
|-------|-----------|---------|
| Smart Commit | `/smart-commit` | Generate Conventional Commits messages |
| PR Description | `/pr-description` | Generate PR title and body from branch diff |
| Branch Cleanup | `/branch-cleanup` | Find and delete merged/stale branches |

### Documentation

| Skill | Invocation | Purpose |
|-------|-----------|---------|
| Generate README | `/generate-readme` | Create/update README from codebase |
| API Docs | `/api-docs` | Document endpoints from route definitions |
| Architecture Docs | `/architecture-docs` | System diagrams from code analysis |

### Debugging

| Skill | Invocation | Purpose |
|-------|-----------|---------|
| Root Cause | `/root-cause` | Scientific method for bug diagnosis |
| Trace Error | `/trace-error` | Map execution path from stack trace |

### Ops

| Skill | Invocation | Purpose |
|-------|-----------|---------|
| Security Audit | `/security-audit` | OWASP Top 10 vulnerability scanning |
| Performance Review | `/performance-review` | Find N+1 queries, memory leaks, etc. |

## Installation

```bash
# Install specific skills
mkdir -p .claude/skills
cp -r skills/development/code-review .claude/skills/
cp -r skills/git/smart-commit .claude/skills/

# Or install all skills
cckit add skill
cckit install global  # Install to ~/.claude/skills/ for all projects
```

## Creating Custom Skills

```yaml
---
name: my-skill
description: What this skill does (used for auto-invocation)
allowed-tools:
  - Read
  - Grep
  - Bash
---

# My Skill

Instructions for Claude when this skill is activated.
```

Place in `.claude/skills/my-skill/SKILL.md` (project) or `~/.claude/skills/my-skill/SKILL.md` (global).
