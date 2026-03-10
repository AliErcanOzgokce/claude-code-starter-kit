---
name: generate-readme
description: Generate or update a README.md from the current project structure, package.json, and existing documentation. Creates a complete, well-structured README.
allowed-tools:
  - Read
  - Write
  - Edit
  - Grep
  - Glob
  - Bash
---

# Generate README

Create or update the project's README.md based on the actual codebase.

## Process

1. **Scan the project**: read package.json/pyproject.toml/Cargo.toml, directory structure, existing docs
2. **Identify key information**: name, description, install steps, usage, API, license
3. **Check for existing README** — update rather than replace if one exists
4. **Generate** following the structure below

## README Structure

```markdown
# Project Name

[1-2 sentence description — what it does and who it's for]

## Quick Start

[3-5 commands to install and run from zero]

## Installation

[Detailed installation steps]

## Usage

[Primary usage examples with code blocks]

## API Reference (if library)

[Key functions/classes with signatures and descriptions]

## Configuration

[Environment variables, config files, CLI flags]

## Development

[How to set up dev environment, run tests, contribute]

## License

[License name with link]
```

## Rules

- **Quick Start in under 5 commands** — the reader should have it running fast
- **Real examples** — use actual function names and realistic data, not `foo`/`bar`
- **No filler** — every section earns its place. Skip sections that don't apply.
- **Keep it current** — base everything on what's actually in the code, not assumptions

## Example Invocation

```
/generate-readme
/generate-readme --update    # Update existing README
```
