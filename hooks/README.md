# Hooks

Claude Code hooks are scripts that run automatically at specific lifecycle points. They can block dangerous actions, enforce quality standards, and automate workflows.

## Categories

### Security (`security/`)

| Hook | Type | Event | Purpose |
|------|------|-------|---------|
| `block-env-access.py` | PreToolUse | Bash/Read/Write/Edit | Prevents access to .env and credential files |
| `block-dangerous-bash.sh` | PreToolUse | Bash | Blocks rm -rf, force push, DROP TABLE, etc. |
| `scan-secrets-on-commit.sh` | PreToolUse | Bash (git commit) | Scans staged files for API keys and tokens |
| `audit-log.py` | PostToolUse | All tools | Logs every tool execution for security review |

### Quality (`quality/`)

| Hook | Type | Event | Purpose |
|------|------|-------|---------|
| `enforce-tests-before-commit.sh` | PreToolUse | Bash (git commit) | Runs test suite before allowing commits |
| `lint-on-write.sh` | PostToolUse | Write/Edit | Lints files after modification |
| `type-check.sh` | PostToolUse | Write/Edit | Type-checks TypeScript files after modification |

### Workflow (`workflow/`)

| Hook | Type | Event | Purpose |
|------|------|-------|---------|
| `auto-format.sh` | PostToolUse | Write/Edit | Auto-formats files using project formatter |
| `notify-on-complete.sh` | Stop | — | OS notification when Claude finishes |
| `context-checkpoint.sh` | PreCompact | — | Saves context snapshot before compaction |

## Installation

```bash
# Copy hooks to your project
mkdir -p .claude/hooks
cp -r hooks/security/ .claude/hooks/
cp -r hooks/quality/ .claude/hooks/
cp -r hooks/workflow/ .claude/hooks/
chmod +x .claude/hooks/**/*.sh .claude/hooks/**/*.py

# Copy the settings template
cp hooks/settings-template.json .claude/settings.json
```

Or use the CLI:

```bash
cckit add hook security
cckit add hook quality
cckit add hook workflow
```

## How Hooks Work

- **Exit 0**: Allow the action
- **Exit 2**: Block the action (stderr message shown to Claude)
- **Other exit**: Non-blocking error (logged in verbose mode)

Hooks receive a JSON event on stdin with `tool_name` and `tool_input` fields.

## Customization

Environment variables for configuration:

| Variable | Hook | Purpose |
|----------|------|---------|
| `CCKIT_TEST_COMMAND` | enforce-tests | Override test command |
| `CCKIT_LINT_COMMAND` | lint-on-write | Override lint command |
| `CCKIT_FORMAT_COMMAND` | auto-format | Override format command |
| `CCKIT_AUDIT_LOG_DIR` | audit-log | Override log directory |
| `CCKIT_CHECKPOINT_DIR` | context-checkpoint | Override checkpoint directory |
