# Contributing

Thanks for your interest in improving the Claude Code Starter Kit. Here's how to contribute.

## What to Contribute

- **New CLAUDE.md templates** for project types not yet covered
- **New hooks** for common safety or workflow needs
- **New skills** for tasks developers frequently ask Claude to do
- **Improvements** to existing templates, hooks, or skills
- **Bug fixes** in the CLI tool or hook scripts
- **Documentation** improvements

## Quality Standards

### CLAUDE.md Templates

- Include all required sections: overview, build commands, code style, testing, "never do this"
- Use `TODO: customize` placeholders for project-specific values
- Provide good/bad code examples side by side
- Target 200-400 lines
- No filler — every line earns its place

### Hook Scripts

- Valid syntax: `bash -n script.sh` or `python3 -m py_compile script.py`
- Comments explaining WHY each check exists
- Correct exit codes: 0 = allow, 2 = block
- Handle edge cases (missing files, missing commands)
- Executable permissions (`chmod +x`)

### Skills (SKILL.md)

- Valid YAML frontmatter with `name` and `description`
- Keyword-rich description for auto-invocation
- Concrete instructions (not vague guidelines)
- Example invocation section
- Output format section

### Agents

- Clear persona in the first paragraph
- Explicit DO and DO NOT lists
- Specified tool access
- Example prompts

## Commit Messages

Follow Conventional Commits:

```
<type>(<scope>): <imperative summary>

[optional body]
```

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`
Scopes: `templates`, `hooks`, `skills`, `agents`, `mcp`, `settings`, `cli`, `workflows`, `examples`, `docs`

## Development Setup

```bash
git clone https://github.com/your-username/claude-code-starter-kit.git
cd claude-code-starter-kit

# For CLI development
cd cli
npm install
npx tsx src/index.ts --help
```

## Validation

Before submitting, run:

```bash
# JSON files
for f in $(find . -name "*.json" -not -path "*/node_modules/*"); do
  node -e "JSON.parse(require('fs').readFileSync('$f','utf8'))" || echo "FAIL: $f"
done

# Shell scripts
for f in $(find . -name "*.sh"); do
  bash -n "$f" || echo "FAIL: $f"
done

# Python scripts
for f in $(find . -name "*.py"); do
  python3 -m py_compile "$f" || echo "FAIL: $f"
done
```
