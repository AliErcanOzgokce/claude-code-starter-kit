---
name: architecture-docs
description: Generate architecture documentation from codebase analysis. Maps dependencies, data flow, component relationships, and key design decisions.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# Architecture Documentation

Generate architecture documentation by analyzing the actual codebase structure.

## Process

1. **Map the project structure**: directories, key files, entry points
2. **Trace dependencies**: imports, package dependencies, service connections
3. **Identify layers**: presentation, business logic, data access, infrastructure
4. **Map data flow**: how data moves through the system (request → response)
5. **Document key decisions**: patterns used, trade-offs made

## Output Format

```markdown
# Architecture Overview

## System Diagram

[ASCII or Mermaid diagram showing major components and their connections]

## Directory Structure

[Annotated tree with purpose of each major directory]

## Component Map

### [Component Name]
- **Purpose**: What it does
- **Dependencies**: What it depends on
- **Dependents**: What depends on it
- **Key files**: Most important files

## Data Flow

[Step-by-step description of a typical request through the system]

## Key Decisions

| Decision | Choice | Rationale | Trade-offs |
|----------|--------|-----------|------------|

## External Dependencies

| Dependency | Purpose | Why this one |
|-----------|---------|-------------|
```

## Rules

- **Analyze actual code** — don't guess or assume from file names alone
- **Focus on the non-obvious** — directory structure is visible; data flow and decisions are not
- **Use diagrams** — a Mermaid graph communicates relationships better than prose
- **Keep it maintainable** — document stable architecture, not implementation details that change weekly

## Example Invocation

```
/architecture-docs
/architecture-docs --focus data-flow
```
