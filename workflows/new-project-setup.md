# Workflow: New Project Setup

Set up Claude Code for a new project from scratch in under 5 minutes.

## Steps

### 1. Initialize Claude Code config

```bash
cd your-project
claude /init
```

This creates a starter `CLAUDE.md` based on your project structure. Review and customize it.

### 2. Choose and apply a template

Pick the closest CLAUDE.md template from `claude-md-templates/`:

| Your project | Template |
|-------------|----------|
| React, Next.js, Vue | `web-frontend` |
| Express, FastAPI, Go API | `backend-api` |
| Frontend + Backend monorepo | `fullstack` |
| React Native, Expo | `mobile` |
| Python ML/data | `data-science` |
| Terraform, Docker, K8s | `devops-infra` |
| npm/PyPI library | `open-source-lib` |
| CLI application | `cli-tool` |
| Not sure | `generic` |

Copy the template to your project root:

```bash
cp path/to/claude-code-starter-kit/claude-md-templates/<type>/CLAUDE.md ./CLAUDE.md
```

### 3. Customize the template

Open `CLAUDE.md` and replace all `TODO: customize` sections:

- Fill in your project name and description
- Update build/test/run commands with your actual commands
- Add your specific architectural decisions
- Define your file structure

### 4. Install hooks (optional)

Copy the hooks you want:

```bash
mkdir -p .claude/hooks
cp -r path/to/claude-code-starter-kit/hooks/security/ .claude/hooks/
cp -r path/to/claude-code-starter-kit/hooks/quality/ .claude/hooks/
cp -r path/to/claude-code-starter-kit/hooks/workflow/ .claude/hooks/
chmod +x .claude/hooks/**/*.sh .claude/hooks/**/*.py
```

Apply a settings template:

```bash
cp path/to/claude-code-starter-kit/settings-templates/solo-developer.json .claude/settings.json
```

### 5. Install skills (optional)

Copy skills you want to use:

```bash
mkdir -p .claude/skills
cp -r path/to/claude-code-starter-kit/skills/development/code-review .claude/skills/
cp -r path/to/claude-code-starter-kit/skills/git/smart-commit .claude/skills/
```

### 6. Verify setup

```bash
claude "Verify my CLAUDE.md is set up correctly. Read it and check for any TODO items I missed."
```

### 7. Commit your config

```bash
git add CLAUDE.md .claude/
git commit -m "chore: add Claude Code configuration"
```

## Post-Setup

- Run `claude /init` periodically to get improvement suggestions
- Update `CLAUDE.md` when your project structure changes
- Share with your team via git — `.claude/settings.json` and hooks work for everyone
