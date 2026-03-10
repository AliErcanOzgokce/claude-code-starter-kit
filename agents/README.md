# Agent Personas

Agent personas give Claude a specialized role with clear boundaries, principles, and output formats. Use them in your CLAUDE.md or as system prompts for focused tasks.

## Available Agents

| Agent | File | Specialty |
|-------|------|-----------|
| Architect | `architect.md` | System design, trade-offs, ADRs |
| Security Auditor | `security-auditor.md` | Vulnerability analysis, OWASP |
| Test Engineer | `test-engineer.md` | Test strategy, coverage, TDD |
| DevOps | `devops-agent.md` | CI/CD, infrastructure, deployment |
| Tech Writer | `tech-writer.md` | Documentation, READMEs, runbooks |

## Usage

Reference an agent in your prompt:

```
claude "Act as the security auditor agent. Audit the authentication flow.
$(cat path/to/agents/security-auditor.md)"
```

Or import in CLAUDE.md:

```markdown
@agents/architect.md
```

## Agent Design

Each agent has:
- **Clear persona** — who they are and their expertise
- **Explicit scope** — what they DO and DO NOT do
- **Tool access** — which tools they need
- **Principles** — how they think about problems
- **Output format** — structured, consistent output
- **Example prompts** — how to activate them effectively
