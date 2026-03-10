#!/usr/bin/env node

/**
 * cckit — Claude Code Starter Kit CLI
 *
 * Scaffolds Claude Code configurations: CLAUDE.md templates,
 * hooks, skills, agents, MCP configs, and settings.
 */

import { runInit } from "./commands/init.js";
import { runAdd } from "./commands/add.js";
import { runList } from "./commands/list.js";
import { runInstall } from "./commands/install.js";
import { runValidate } from "./commands/validate.js";
import { runUpdate } from "./commands/update.js";
import * as r from "./lib/renderer.js";
import type { Flags } from "./types.js";

const VERSION = "1.0.0";

const USAGE = `
${r.bold("cckit")} — Claude Code Starter Kit CLI

${r.bold("Usage:")}
  cckit <command> [options]

${r.bold("Examples:")}
  cckit init                     Set up Claude Code for your project
  cckit add hook security        Add security hooks
  cckit add skill code-review    Add the code-review skill
  cckit list                     Show all available components
  cckit validate                 Check your configuration

${r.bold("Commands:")}
  init                    Interactive project setup wizard
  add <type> <name>       Add a component (hook/skill/agent/mcp/settings/template)
  list [type]             List available templates and components
  install [global]        Install skills to ~/.claude/ or .claude/
  validate                Validate current project's Claude Code config
  update                  Pull latest templates from GitHub

${r.bold("Flags:")}
  -h, --help              Show this help message
  -v, --version           Print version
  -y, --yes               Skip all confirmations
      --json              Machine-readable output to stdout
  -q, --quiet             Suppress non-essential output
      --dry-run           Show what would happen without doing it
      --no-color          Disable colored output
      --type <type>       Filter by component type (for list)

Run ${r.bold("cckit <command> --help")} for command-specific help.
`.trim();

function parseFlags(argv: string[]): { args: string[]; flags: Flags } {
  const args: string[] = [];
  const flags: Flags = {
    yes: false,
    json: false,
    quiet: false,
    dryRun: false,
    noColor: false,
    help: false,
    version: false,
  };

  let i = 0;
  while (i < argv.length) {
    const arg = argv[i]!;

    switch (arg) {
      case "-h":
      case "--help":
        flags.help = true;
        break;
      case "-v":
      case "--version":
        flags.version = true;
        break;
      case "-y":
      case "--yes":
        flags.yes = true;
        break;
      case "--json":
        flags.json = true;
        break;
      case "-q":
      case "--quiet":
        flags.quiet = true;
        break;
      case "--dry-run":
        flags.dryRun = true;
        break;
      case "--no-color":
        flags.noColor = true;
        break;
      case "--type":
        i++;
        flags.type = argv[i];
        break;
      default:
        if (arg.startsWith("-")) {
          r.error(`Unknown flag: ${arg}`, "Run `cckit --help` for usage");
          process.exit(2);
        }
        args.push(arg);
    }
    i++;
  }

  return { args, flags };
}

async function main(): Promise<void> {
  const { args, flags } = parseFlags(process.argv.slice(2));

  if (flags.version) {
    r.output(`cckit ${VERSION}`);
    process.exit(0);
  }

  if (flags.help || args.length === 0) {
    r.output(USAGE);
    process.exit(0);
  }

  const command = args[0];
  const commandArgs = args.slice(1);

  switch (command) {
    case "init":
      await runInit(commandArgs, flags);
      break;
    case "add":
      await runAdd(commandArgs, flags);
      break;
    case "list":
      await runList(commandArgs, flags);
      break;
    case "install":
      await runInstall(commandArgs, flags);
      break;
    case "validate":
      await runValidate(commandArgs, flags);
      break;
    case "update":
      await runUpdate(commandArgs, flags);
      break;
    default:
      r.error(
        `Unknown command: ${command}`,
        "Run `cckit --help` to see available commands"
      );
      process.exit(2);
  }
}

main().catch((err) => {
  r.error(
    err instanceof Error ? err.message : "An unexpected error occurred",
    "If this persists, please file an issue at https://github.com/your-repo/claude-code-starter-kit/issues"
  );
  process.exit(1);
});
