# Claude Code Starter Kit

**Production-ready templates, hooks, skills, and tools for Claude Code.** Stop configuring from scratch — start with battle-tested defaults and customize from there.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Quick Start

```bash
# Clone the repo
git clone https://github.com/your-username/claude-code-starter-kit.git
cd claude-code-starter-kit

# Option 1: Use the CLI
cd cli && npm install && npm link
cd /path/to/your/project
cckit init

# Option 2: Copy manually
cp claude-md-templates/web-frontend/CLAUDE.md /path/to/your/project/CLAUDE.md
```

## What's Inside

```
claude-code-starter-kit/
│
├── claude-md-templates/          # 9 project-specific CLAUDE.md templates
│   ├── web-frontend/             #   React/Next.js/Vue/Svelte
│   ├── backend-api/              #   Express/FastAPI/Go/Rust APIs
│   ├── fullstack/                #   Monorepo fullstack apps
│   ├── mobile/                   #   React Native/Expo/Flutter
│   ├── data-science/             #   Python ML/AI/data projects
│   ├── devops-infra/             #   Terraform/Docker/Kubernetes
│   ├── open-source-lib/          #   Library/SDK/package publishing
│   ├── cli-tool/                 #   CLI applications (clig.dev)
│   └── generic/                  #   Language-agnostic baseline
│
├── hooks/                        # 10 ready-to-use hook scripts
│   ├── security/                 #   Block env access, dangerous bash, secrets
│   ├── quality/                  #   Enforce tests, lint on write, type check
│   └── workflow/                 #   Auto-format, notifications, checkpoints
│
├── skills/                       # 13 SKILL.md files for Claude capabilities
│   ├── development/              #   Code review, refactor, add tests, explain
│   ├── git/                      #   Smart commit, PR description, branch cleanup
│   ├── documentation/            #   README, API docs, architecture docs
│   ├── debugging/                #   Root cause analysis, error tracing
│   └── ops/                      #   Security audit, performance review
│
├── agents/                       # 5 specialized agent personas
│   ├── architect.md              #   System design and trade-offs
│   ├── security-auditor.md       #   Vulnerability analysis
│   ├── test-engineer.md          #   Test strategy and TDD
│   ├── devops-agent.md           #   CI/CD and infrastructure
│   └── tech-writer.md            #   Documentation and runbooks
│
├── mcp-configs/                  # 5 MCP server configurations
│   ├── github.json               #   GitHub API access
│   ├── postgres.json             #   PostgreSQL database
│   ├── filesystem-extended.json  #   Extended file system
│   ├── slack.json                #   Slack messaging
│   └── web-search.json           #   Brave web search
│
├── settings-templates/           # 4 permission/hook presets
│   ├── solo-developer.json       #   Permissive, auto-format
│   ├── team-production.json      #   Full safety, audit trail
│   ├── ci-cd.json                #   Broad for automation
│   └── security-hardened.json    #   Minimal, read-only focus
│
├── workflows/                    # 6 step-by-step guides
│   ├── new-project-setup.md      #   5-minute setup from scratch
│   ├── legacy-codebase-onboarding.md
│   ├── tdd-workflow.md
│   ├── pr-review-workflow.md
│   ├── multi-agent-workflow.md
│   └── debug-production-bug.md
│
├── cli/                          # cckit CLI tool (TypeScript)
│   └── src/
│       ├── commands/             #   init, add, list, validate, install, update
│       └── lib/                  #   Detector, installer, validator, renderer
│
└── examples/
    ├── minimal/                  # Bare-bones setup (15 lines)
    └── full-setup/               # Production-ready with hooks and settings
```

## Which Template Is Right for Me?

```
Is it a mobile app?
  └─ Yes → mobile/
  └─ No → Does it have a frontend?
             └─ Yes → Also a backend in same repo?
                        └─ Yes → fullstack/
                        └─ No → web-frontend/
             └─ No → Is it a library/package?
                        └─ Yes → open-source-lib/
                        └─ No → Is it a CLI tool?
                                   └─ Yes → cli-tool/
                                   └─ No → ML/data science?
                                              └─ Yes → data-science/
                                              └─ No → Infrastructure?
                                                         └─ Yes → devops-infra/
                                                         └─ No → API service?
                                                                    └─ Yes → backend-api/
                                                                    └─ No → generic/
```

## CLI Tool (`cckit`)

```bash
cckit init                      # Interactive setup with auto-detection
cckit add hook security         # Add security hooks to your project
cckit add skill code-review     # Add a specific skill
cckit list                      # Show all available components
cckit list --type skill --json  # Machine-readable skill list
cckit validate                  # Check your config for issues
cckit update                    # Pull latest templates
```

## How It Works

### CLAUDE.md Templates

CLAUDE.md is Claude Code's memory file — loaded at the start of every conversation. A good CLAUDE.md means Claude understands your project's architecture, conventions, and common pitfalls without you explaining them each time.

Each template includes:
- Project context and architecture overview
- Exact build/test/run commands
- Code style with good/bad examples
- "Never do this" section for common mistakes
- Framework-specific patterns and idioms

### Hooks

Hooks are scripts that run automatically when Claude uses tools. They can:
- **Block dangerous actions** (deleting files, force pushing)
- **Enforce quality** (run tests before commit, lint after edit)
- **Automate workflows** (format on save, notify on completion)

### Skills

Skills are reusable instructions that Claude activates automatically (from the description) or manually (via `/skill-name`). They define a structured approach to tasks like code review, refactoring, or generating documentation.

### Settings Templates

Pre-configured permission and hook settings for different scenarios — from permissive solo development to locked-down security-hardened environments.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on adding templates, hooks, skills, and other components.

## License

MIT — see [LICENSE](LICENSE).
