---
name: explain-code
description: Explain how code works with clear, layered explanations. Covers purpose, control flow, data flow, and design decisions at the right level of detail.
allowed-tools:
  - Read
  - Grep
  - Glob
---

# Explain Code

Explain the specified code clearly, at a level appropriate for the reader.

## Process

1. **Read the code** — the specified file, function, or module
2. **Read related code** — imports, types, callers, and callees for full context
3. **Explain in layers** from high-level to detailed:

### Layer 1: Purpose (1-2 sentences)
What does this code do and why does it exist?

### Layer 2: How It Works (paragraph)
Walk through the logic step by step. Use plain English, not just restating the code.

### Layer 3: Key Details
- Data flow: what goes in, what comes out, what's transformed
- Control flow: branches, loops, early returns, error paths
- Side effects: file writes, network calls, state mutations
- Design patterns: any patterns used (strategy, observer, middleware, etc.)

### Layer 4: Connections
- What calls this code? What does it call?
- How does it fit in the broader architecture?

## Rules

- **No code restatement** — "it calls `sort()`" adds nothing. Explain *why* it sorts and *what* the sort achieves.
- **Use analogies** for complex algorithms or patterns
- **Highlight non-obvious parts** — the tricky bits, the "why" behind unusual choices
- **Be honest about unclear parts** — if the code is confusing, say so and explain what you think it does

## Output Format

```markdown
## Explanation: [function/file name]

### What it does
[1-2 sentence summary]

### How it works
[Step-by-step walkthrough]

### Key details
[Data flow, control flow, side effects, patterns]

### Context
[Callers, callees, architectural role]
```

## Example Invocation

```
/explain-code src/auth/middleware.ts
/explain-code the caching logic in fetchUserData
```
