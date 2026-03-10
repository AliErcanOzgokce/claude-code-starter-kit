# cckit CLI

The `cckit` command-line tool scaffolds Claude Code configurations following [clig.dev](https://clig.dev) best practices.

## Install

```bash
cd cli
npm install
npm link  # Makes `cckit` available globally
```

## Commands

### `cckit init`

Interactive project setup wizard. Auto-detects your project type and creates a CLAUDE.md.

```bash
cckit init                  # Interactive mode
cckit init web-frontend     # Specify type directly
cckit init --yes            # Skip confirmations, use auto-detected type
cckit init --dry-run        # Show what would happen
```

### `cckit add <type> <name>`

Add a component to your project.

```bash
cckit add hook security          # Add all security hooks
cckit add skill code-review      # Add a specific skill
cckit add template backend-api   # Copy a CLAUDE.md template
cckit add settings solo-developer # Install settings template
```

### `cckit list [type]`

List available components.

```bash
cckit list                  # All components
cckit list --type skill     # Only skills
cckit list --json           # JSON output for scripting
```

### `cckit validate`

Check your project's Claude Code configuration for issues.

```bash
cckit validate              # Human-readable report
cckit validate --json       # Machine-readable output
```

### `cckit install [global]`

Install skills to your project or globally.

```bash
cckit install               # Install to .claude/ (project)
cckit install global        # Install to ~/.claude/ (all projects)
```

### `cckit update`

Pull latest templates from the git repository.

```bash
cckit update
cckit update --dry-run
```

## Design Principles

Following [clig.dev](https://clig.dev):

- **Data to stdout, logs to stderr** — pipe-friendly output
- **Colors only when TTY** — respects `NO_COLOR` and piped output
- **Exit 0 on success, non-zero on failure** — correct exit codes
- **`--json` for scripting** — machine-readable output
- **`--yes` for automation** — skip confirmations in CI
- **`--dry-run` for preview** — see what would happen
- **Human-friendly errors** — what went wrong + how to fix it
