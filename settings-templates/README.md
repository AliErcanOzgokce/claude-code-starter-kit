# Settings Templates

Pre-configured `.claude/settings.json` files for different use cases. These control permissions and hooks.

## Templates

| Template | Use Case | Permissions | Hooks |
|----------|----------|-------------|-------|
| `solo-developer.json` | Personal projects | Permissive (git, npm, read/write) | Auto-format, notifications |
| `team-production.json` | Team/production code | Moderate (no push, no force) | Full security + quality + audit |
| `ci-cd.json` | CI/CD automation | Broad (automated workflows) | Security guards only |
| `security-hardened.json` | Sensitive codebases | Minimal (read-only + grep) | Full security + audit trail |

## Installation

```bash
# Copy to your project
cp settings-templates/solo-developer.json .claude/settings.json

# Or use the CLI
cckit add settings solo-developer
```

## Choosing a Template

- **Starting a personal project?** → `solo-developer`
- **Working on a team?** → `team-production`
- **Setting up Claude in CI?** → `ci-cd`
- **Handling sensitive data?** → `security-hardened`

## Customization

Edit `.claude/settings.json` after installing. Key sections:

- `permissions.allow` — tools and commands Claude can use freely
- `permissions.deny` — tools and commands that are always blocked
- `hooks` — scripts that run at lifecycle events
