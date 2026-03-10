# Project: TODO: Project Name

## Overview

<!-- TODO: customize — 2-3 sentences describing what this project does and why it exists -->

This is a [type of project] that [primary purpose]. Built with [primary tech stack].

## Architecture

<!-- TODO: customize — describe the high-level architecture -->

```
src/
├── core/          # Business logic
├── api/           # External interfaces
├── utils/         # Shared utilities
└── types/         # Type definitions
```

## Build & Run

```bash
# Install dependencies
# TODO: customize
npm install

# Run development server
# TODO: customize
npm run dev

# Run tests
# TODO: customize
npm test

# Build for production
# TODO: customize
npm run build

# Lint and format
# TODO: customize
npm run lint
npm run format
```

## Code Style

### Naming

- Files: `kebab-case.ts`
- Classes: `PascalCase`
- Functions/variables: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Types/Interfaces: `PascalCase` (no `I` prefix)

### Functions

```typescript
// GOOD: small, single-purpose, descriptive name
function parseUserInput(raw: string): ParsedInput {
  const trimmed = raw.trim();
  if (!trimmed) throw new ValidationError("Input cannot be empty");
  return { value: trimmed, length: trimmed.length };
}

// BAD: vague name, multiple responsibilities, no types
function process(data) {
  // does validation AND transformation AND persistence
}
```

### Error handling

```typescript
// GOOD: specific error types, actionable messages
throw new NotFoundError(`User ${id} not found in database`);

// BAD: generic errors, no context
throw new Error("not found");
```

### Imports

- Group imports: external packages first, then internal modules, then types
- Use named imports over default imports where possible
- Never use wildcard imports (`import *`)

## Key Decisions

<!-- TODO: customize — document architectural decisions and their rationale -->

- **Decision**: [What was decided]
  - **Rationale**: [Why this choice was made]
  - **Trade-offs**: [What was given up]

## Testing

<!-- TODO: customize -->

- Unit tests live next to source files: `foo.ts` → `foo.test.ts`
- Integration tests in `tests/integration/`
- Minimum coverage target: 80%
- Test naming: `describe("ClassName", () => { it("should [expected behavior] when [condition]") })`

```typescript
// GOOD: clear arrange-act-assert, descriptive name
it("should return empty array when no users match filter", () => {
  const users = [createUser({ role: "admin" })];
  const result = filterUsers(users, { role: "viewer" });
  expect(result).toEqual([]);
});

// BAD: vague, tests implementation detail
it("works", () => {
  expect(filterUsers(users, filter).length).toBe(0);
});
```

## Never Do This

1. **Never commit secrets, API keys, or credentials** — use environment variables and `.env` files (gitignored)
2. **Never modify generated files directly** — edit the source/config that generates them
3. **Never ignore TypeScript/linter errors** — fix the root cause, don't add `@ts-ignore` or `eslint-disable`
4. **Never use `any` type** — use `unknown` and narrow, or define a proper type
5. **Never write functions longer than 50 lines** — extract helpers, each function does one thing

## Common Patterns

<!-- TODO: customize — add patterns specific to your project -->

### Configuration loading

```typescript
// Load config with environment-specific overrides
const config = loadConfig({
  defaults: baseConfig,
  overrides: process.env.NODE_ENV === "production" ? prodConfig : devConfig,
});
```

### Async operations

```typescript
// Always handle errors in async code
const result = await fetchData().catch((err) => {
  logger.error("Failed to fetch data", { error: err.message });
  throw new ServiceError("Data fetch failed", { cause: err });
});
```

## Dependencies

<!-- TODO: customize — list critical dependencies and why they were chosen -->

| Package | Purpose | Why this one |
|---------|---------|-------------|
| `example` | Core functionality | Most maintained, smallest bundle |

## Deployment

<!-- TODO: customize -->

```bash
# Staging
# TODO: customize
npm run deploy:staging

# Production
# TODO: customize
npm run deploy:production
```

## Troubleshooting

<!-- TODO: customize — common issues and solutions -->

| Symptom | Cause | Fix |
|---------|-------|-----|
| `MODULE_NOT_FOUND` | Missing dependency | Run `npm install` |
| Port already in use | Another process | `lsof -i :3000` then kill the process |
