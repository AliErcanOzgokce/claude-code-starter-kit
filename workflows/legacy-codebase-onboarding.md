# Workflow: Legacy Codebase Onboarding

Use Claude Code to quickly understand and start working in an unfamiliar codebase.

## Steps

### 1. Initial exploration

```
claude "Analyze this codebase. Tell me:
1. What does this project do?
2. What's the tech stack?
3. What's the directory structure?
4. How do I build and run it?
5. What are the main entry points?"
```

### 2. Generate CLAUDE.md

```
claude "Based on your analysis, generate a CLAUDE.md for this project. Include:
- Project overview
- Build/test/run commands (test that they actually work)
- Code style patterns you observed
- Key architectural decisions visible in the code
- File structure overview"
```

Review and save the output as `CLAUDE.md`.

### 3. Map the architecture

```
claude /architecture-docs
```

Or manually:

```
claude "Create an architecture diagram showing:
- Major components and their responsibilities
- How data flows through the system
- External dependencies and integrations
- Database schema overview"
```

### 4. Identify hot spots

```
claude "Analyze git history to find:
- Most frequently changed files (likely complex/problematic)
- Recent areas of active development
- Files with many authors (potential knowledge silos)
Run: git log --format=format: --name-only --since='6 months ago' | sort | uniq -c | sort -rn | head -20"
```

### 5. Understand the test landscape

```
claude "Analyze the test suite:
- What testing frameworks are used?
- What's the approximate coverage?
- Are there integration/e2e tests?
- What areas are well-tested vs under-tested?
Run the tests and report results."
```

### 6. Document tribal knowledge

As you learn things through exploration, add them to CLAUDE.md:

```
claude "Add to CLAUDE.md: [thing you just learned about the codebase]"
```

### 7. Set up hooks for safety

When working on unfamiliar code, use the safety hooks:

```bash
# Copy security hooks to prevent accidents
cp -r path/to/starter-kit/hooks/security/ .claude/hooks/
cp path/to/starter-kit/settings-templates/team-production.json .claude/settings.json
```

## Tips

- **Don't try to understand everything at once.** Start with one feature path.
- **Read tests first.** Tests are documentation that can't lie.
- **Ask Claude to trace a request.** "Trace what happens when a user clicks Login from the UI through to the database."
- **Use git blame strategically.** "Who last changed this file and what was the commit message? git blame <file>"
