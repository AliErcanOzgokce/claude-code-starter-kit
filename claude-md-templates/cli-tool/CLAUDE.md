# Project: TODO: Project Name

## Overview

<!-- TODO: customize — what does this CLI do? who uses it? -->

A command-line tool built with [Node.js/Go/Rust/Python] following [clig.dev](https://clig.dev) best practices.

## Architecture

```
src/
├── index.ts              # Entry point, argument parsing, subcommand routing
├── commands/
│   ├── init.ts           # Subcommand implementations
│   ├── build.ts
│   └── deploy.ts
├── lib/
│   ├── config.ts         # Config file loading (flag > env > file > default)
│   ├── output.ts         # stdout/stderr helpers, TTY detection, colors
│   ├── errors.ts         # Error types with actionable messages
│   └── prompts.ts        # Interactive prompts (respects --yes flag)
└── types.ts
```

<!-- TODO: customize -->

## Build & Run

```bash
# Install dependencies
npm install

# Run in development
npx tsx src/index.ts <command> [args]

# Build
npm run build

# Link globally for testing
npm link

# Run tests
npm test

# Lint
npm run lint

# Type check
npx tsc --noEmit
```

## Code Style

### Command structure (git-style subcommands)

```typescript
// GOOD: each command is a self-contained module
// src/commands/init.ts
export const initCommand: Command = {
  name: "init",
  description: "Initialize a new project in the current directory",
  args: [
    { name: "template", description: "Template to use", required: false },
  ],
  flags: {
    "--yes": { short: "-y", description: "Skip confirmations", type: "boolean" },
    "--dir": { short: "-d", description: "Target directory", type: "string", default: "." },
  },
  examples: [
    { cmd: "mytool init", desc: "Interactive setup in current directory" },
    { cmd: "mytool init react --yes", desc: "Quick setup with React template" },
  ],
  async run(args, flags) {
    // Implementation
  },
};
```

### Output conventions

```typescript
// GOOD: data to stdout, everything else to stderr
// Users can pipe: mytool list --json | jq '.[] | .name'

function output(data: unknown): void {
  // Data output — always stdout
  process.stdout.write(JSON.stringify(data, null, 2) + "\n");
}

function log(message: string): void {
  // Human messages — always stderr (so piping works)
  if (process.stderr.isTTY) {
    process.stderr.write(chalk.blue("info") + " " + message + "\n");
  } else {
    process.stderr.write("info: " + message + "\n");
  }
}

function error(message: string, hint?: string): void {
  process.stderr.write(chalk.red("error") + " " + message + "\n");
  if (hint) process.stderr.write("  " + chalk.dim(hint) + "\n");
}

// BAD: mixing data and logs on stdout
console.log("Loading config...");   // This breaks piping!
console.log(JSON.stringify(data));
```

### Error messages

```typescript
// GOOD: what happened + why + how to fix
error(
  `Config file not found at ${configPath}`,
  `Run \`${binName} init\` to create one, or set CONFIG_PATH env variable.`
);
process.exit(1);

// BAD: generic, no actionable guidance
console.error("Error: file not found");
process.exit(1);
```

### Exit codes

```typescript
// Follow convention:
// 0  = success
// 1  = general error
// 2  = usage error (bad arguments)
// 64 = usage error (EX_USAGE from sysexits.h)

if (!args.command) {
  printUsage();
  process.exit(2);
}
```

### TTY detection

```typescript
// GOOD: adapt output to context
const isTTY = process.stdout.isTTY;
const useColor = isTTY && !process.env.NO_COLOR;

if (flags.json || !isTTY) {
  // Machine-readable output
  output(results);
} else {
  // Human-friendly table with colors
  printTable(results);
}
```

### Interactive prompts

```typescript
// GOOD: respect --yes flag, provide defaults
async function confirm(message: string, flags: Flags): Promise<boolean> {
  if (flags.yes) return true;
  if (!process.stdin.isTTY) {
    error("Cannot prompt for confirmation in non-interactive mode", "Use --yes flag");
    process.exit(1);
  }
  return await promptYesNo(message);
}
```

## Key Decisions

<!-- TODO: customize -->

- **Arg parser**: [Commander / yargs / custom] — [rationale]
- **Distribution**: npm global install, homebrew, standalone binary
- **Config format**: JSON (machine-editable, schema-validatable)

## Testing

```typescript
// Test command execution
describe("init command", () => {
  it("should create config file in target directory", async () => {
    const tmpDir = await mkdtemp("test-init");
    await initCommand.run([], { dir: tmpDir, yes: true });
    expect(existsSync(join(tmpDir, "config.json"))).toBe(true);
  });

  it("should exit 2 when target directory does not exist", async () => {
    const result = await runCli(["init", "--dir", "/nonexistent"]);
    expect(result.exitCode).toBe(2);
    expect(result.stderr).toContain("Directory does not exist");
  });
});

// Test output format
describe("list command", () => {
  it("should output valid JSON when --json flag is set", async () => {
    const result = await runCli(["list", "--json"]);
    const parsed = JSON.parse(result.stdout);
    expect(Array.isArray(parsed)).toBe(true);
  });
});
```

- Test both success and failure paths
- Test `--json` output is valid JSON
- Test exit codes match expected conventions
- Test with and without TTY (mock `process.stdout.isTTY`)
- Test `--yes` skips all prompts

## Never Do This

1. **Never print data and logs to the same stream** — data to stdout, logs to stderr
2. **Never use colors when piped** — check `isTTY` and respect `NO_COLOR`
3. **Never show stack traces to users** — catch errors, print human message + hint
4. **Never require interactive input in CI** — always provide `--yes` / `-y` flag
5. **Never break backwards compatibility of flags** — deprecate first, remove in next major

## Common Patterns

### Configuration precedence

```typescript
// CLI flags > env vars > project config > global config > defaults
function loadConfig(flags: Flags): Config {
  const defaults = { timeout: 30000, verbose: false };
  const globalConfig = readJsonSafe(GLOBAL_CONFIG_PATH);
  const projectConfig = readJsonSafe(PROJECT_CONFIG_PATH);
  const envConfig = {
    timeout: process.env.MYTOOL_TIMEOUT ? parseInt(process.env.MYTOOL_TIMEOUT) : undefined,
  };
  return { ...defaults, ...globalConfig, ...projectConfig, ...envConfig, ...flags };
}
```

### Help text structure

```
mytool — A tool that does something useful

Usage:
  mytool <command> [flags]

Examples:
  mytool init                    Set up a new project
  mytool build --watch           Build with file watching
  mytool deploy --env production Deploy to production

Commands:
  init       Initialize a new project
  build      Build the project
  deploy     Deploy to an environment

Flags:
  -h, --help       Show this help message
  -v, --version    Show version
  -q, --quiet      Suppress non-essential output
      --json       Output as JSON
      --no-color   Disable colored output

Run 'mytool <command> --help' for more information on a command.
```

### Progress for long operations

```typescript
const spinner = createSpinner("Building project...");
spinner.start();
try {
  await build();
  spinner.success("Build complete");
} catch (err) {
  spinner.fail("Build failed");
  error(err.message, "Check build logs at ./build.log");
  process.exit(1);
}
```
