---
name: add-tests
description: Generate comprehensive tests for existing code. Creates unit tests, integration tests, and edge case coverage using the project's testing framework.
allowed-tools:
  - Read
  - Write
  - Edit
  - Grep
  - Glob
  - Bash
---

# Add Tests

Generate tests for the specified code, targeting meaningful coverage of behavior and edge cases.

## Process

1. **Read the source code** and understand its public interface
2. **Identify the testing framework** from project config (package.json, pyproject.toml, Cargo.toml)
3. **Find existing test patterns** — match the project's style for imports, assertions, helpers
4. **Generate tests** covering:
   - Happy path (expected inputs → expected outputs)
   - Edge cases (empty input, null, boundary values, maximum sizes)
   - Error paths (invalid input, network failures, missing resources)
   - Important state transitions
5. **Run the tests** to verify they pass

## Test Quality Rules

- **Test behavior, not implementation** — if the test breaks when you refactor internals, it's too coupled
- **One assertion per concept** — each test should verify one thing (may use multiple expect calls)
- **Descriptive names**: `"should return empty array when no users match filter"`, not `"test1"`
- **Arrange-Act-Assert** — clear structure in every test
- **No test interdependence** — each test sets up its own state
- **Prefer fakes over mocks** — mock only external dependencies (network, file system, clock)
- **Match project conventions** — use the same assertion library, file locations, and naming

## Output Format

```
## Tests Added: [source file]

### Test File: [path/to/test/file]

| Test | Type | What it verifies |
|------|------|-----------------|
| should ... when ... | unit | [behavior] |
| should ... when ... | edge case | [behavior] |
| should ... when ... | error | [behavior] |

### Coverage
- Lines: X → Y%
- Branches: X → Y%
- Functions: X → Y%
```

## Example Invocation

```
/add-tests src/services/auth.ts
/add-tests the checkout flow
```
