# Project: TODO: Project Name

## Overview

<!-- TODO: customize — what does this library do? who is the target audience? -->

An open-source library/SDK published to [npm/PyPI/crates.io] providing [core functionality].

## Architecture

```
/
├── src/                  # Library source code
│   ├── index.ts          # Public API entry point (barrel exports)
│   ├── core/             # Core logic
│   ├── adapters/         # Integration adapters (optional)
│   └── types.ts          # Public type definitions
├── tests/
│   ├── unit/             # Unit tests
│   └── integration/      # Integration tests
├── examples/             # Usage examples
├── docs/                 # Documentation source (if not using README only)
├── benchmarks/           # Performance benchmarks (optional)
├── package.json
├── tsconfig.json
├── tsconfig.build.json   # Build-specific TS config (excludes tests)
├── vitest.config.ts      # Test configuration
├── CHANGELOG.md
├── CONTRIBUTING.md
└── LICENSE
```

<!-- TODO: customize -->

## Build & Run

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Build library
npm run build

# Type check
npx tsc --noEmit

# Lint
npm run lint

# Format
npm run format

# Run examples
npx tsx examples/basic.ts

# Publish (after version bump)
npm publish

# Generate docs (if using TypeDoc/TSDoc)
npm run docs
```

## Code Style

### Public API design

```typescript
// GOOD: minimal, focused public API with clear types
// src/index.ts — only export what users need
export { createClient } from "./core/client";
export type { ClientOptions, Client } from "./types";

// GOOD: options object for 3+ params, sensible defaults
interface ClientOptions {
  baseUrl: string;
  timeout?: number;   // default: 30000
  retries?: number;   // default: 3
}

export function createClient(options: ClientOptions): Client {
  const { baseUrl, timeout = 30000, retries = 3 } = options;
  // ...
}

// BAD: too many positional args, leaking internal types
export function createClient(
  url: string, timeout: number, retries: number,
  _internalCache: Map<string, unknown>
) { ... }
```

### Error handling

```typescript
// GOOD: custom error class with error code for programmatic handling
export class LibraryError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly cause?: Error
  ) {
    super(message);
    this.name = "LibraryError";
  }
}

export class TimeoutError extends LibraryError {
  constructor(url: string, timeout: number) {
    super(
      `Request to ${url} timed out after ${timeout}ms`,
      "TIMEOUT"
    );
  }
}

// BAD: throwing plain strings or generic errors
throw "request failed";
throw new Error("timeout");
```

### Backwards compatibility

```typescript
// GOOD: deprecation with migration path
/** @deprecated Use `createClient` instead. Will be removed in v3.0. */
export function connect(url: string): Client {
  return createClient({ baseUrl: url });
}

// GOOD: semver — breaking changes only in major versions
// v1.x → v2.0: renamed connect() to createClient()
```

### Documentation (TSDoc)

```typescript
/**
 * Creates a new API client instance.
 *
 * @param options - Configuration options for the client
 * @returns A configured client ready to make requests
 *
 * @example
 * ```ts
 * const client = createClient({ baseUrl: "https://api.example.com" });
 * const users = await client.getUsers();
 * ```
 */
export function createClient(options: ClientOptions): Client { ... }
```

## Key Decisions

<!-- TODO: customize -->

- **Build tool**: [tsup / unbuild / Rollup] — [rationale]
- **Output formats**: ESM + CJS dual package for maximum compatibility
- **Minimum Node version**: 18+ (current LTS)
- **Test framework**: [Vitest / Jest] — [rationale]

## Testing

```typescript
// Unit test — pure function
describe("parseInput", () => {
  it("should parse valid JSON string", () => {
    expect(parseInput('{"key": "value"}')).toEqual({ key: "value" });
  });

  it("should throw ParseError for invalid JSON", () => {
    expect(() => parseInput("not json")).toThrow(ParseError);
  });
});

// Integration test — with real dependencies
describe("Client", () => {
  it("should fetch data from API", async () => {
    const server = setupMockServer();
    server.use(
      http.get("/api/users", () => HttpResponse.json([{ id: 1, name: "Alice" }]))
    );

    const client = createClient({ baseUrl: server.url });
    const users = await client.getUsers();

    expect(users).toHaveLength(1);
    expect(users[0].name).toBe("Alice");
  });
});
```

- 90%+ code coverage target for libraries
- Test edge cases: empty input, null, undefined, large data
- Test error paths: network failures, invalid responses, timeouts
- Test type exports: ensure public types compile correctly

## Never Do This

1. **Never export internal implementation details** — keep the public API surface small
2. **Never make breaking changes in minor/patch versions** — follow semver strictly
3. **Never add unnecessary dependencies** — every dep is a liability for users
4. **Never ship without TypeScript types** — include `.d.ts` files or inline types
5. **Never ignore bundle size** — track with `bundlephobia` or `size-limit`

## Common Patterns

### Dual ESM/CJS build

```json
{
  "name": "my-library",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "require": "./dist/index.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist"]
}
```

### Changesets for versioning

```bash
# Add a changeset for your PR
npx changeset
# CI publishes automatically on merge to main
```

### Size tracking

```json
{
  "size-limit": [
    { "path": "dist/index.js", "limit": "10 KB" }
  ]
}
```

## Publishing Checklist

- [ ] All tests pass
- [ ] CHANGELOG.md updated
- [ ] Version bumped (semver)
- [ ] Types are correct and exported
- [ ] Bundle size is acceptable
- [ ] README examples work with new version
- [ ] Breaking changes documented in migration guide
