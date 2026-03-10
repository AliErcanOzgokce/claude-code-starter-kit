# Examples

Real-world configuration examples showing different levels of Claude Code setup.

## Minimal Setup

The `minimal/` directory shows the bare minimum: a CLAUDE.md with build commands, code style, and a few rules. This is enough to significantly improve Claude's output.

**Best for**: Personal projects, quick experiments, getting started.

## Full Setup

The `full-setup/` directory shows a production-ready configuration for a fullstack e-commerce app, including:

- Detailed CLAUDE.md with architecture, patterns, and decisions
- `.claude/settings.json` with permissions and hooks
- Security hooks for protecting secrets

**Best for**: Team projects, production codebases, security-conscious environments.

## Start Here

1. Look at `minimal/` to see how little config you need
2. Look at `full-setup/` to see what a mature setup looks like
3. Pick a template from `claude-md-templates/` that matches your project
4. Run `cckit init` to get started
