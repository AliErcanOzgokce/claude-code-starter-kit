/**
 * cckit add <type> <name> — Add a component to the current project.
 */

import { existsSync, mkdirSync, copyFileSync, chmodSync, readdirSync, statSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { getKitRoot } from "../lib/config.js";
import { installFile, planInstall, executeInstall } from "../lib/installer.js";
import * as r from "../lib/renderer.js";
import type { Flags } from "../types.js";

const TYPE_MAP: Record<string, { sourceDir: string; destDir: string }> = {
  hook: { sourceDir: "hooks", destDir: ".claude/hooks" },
  skill: { sourceDir: "skills", destDir: ".claude/skills" },
  agent: { sourceDir: "agents", destDir: ".claude/agents" },
  mcp: { sourceDir: "mcp-configs", destDir: "." },
  settings: { sourceDir: "settings-templates", destDir: ".claude" },
  template: { sourceDir: "claude-md-templates", destDir: "." },
};

async function confirm(message: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  return new Promise((resolve) => {
    rl.question(`${message} [Y/n] `, (answer) => {
      rl.close();
      resolve(answer.trim() === "" || answer.toLowerCase().startsWith("y"));
    });
  });
}

export async function runAdd(args: string[], flags: Flags): Promise<void> {
  const type = args[0];
  const name = args[1];

  if (!type) {
    r.error(
      "Missing component type",
      "Usage: cckit add <type> <name>\nTypes: hook, skill, agent, mcp, settings, template"
    );
    process.exit(2);
  }

  if (!(type in TYPE_MAP)) {
    r.error(
      `Unknown type: ${type}`,
      `Available types: ${Object.keys(TYPE_MAP).join(", ")}`
    );
    process.exit(2);
  }

  const config = TYPE_MAP[type]!;
  const kitRoot = getKitRoot();
  const sourceBase = join(kitRoot, config.sourceDir);

  if (!existsSync(sourceBase)) {
    r.error(`Source directory not found: ${sourceBase}`, "Check your CCKIT_ROOT setting");
    process.exit(1);
  }

  // Determine what to install
  let sourcePath: string;

  if (!name) {
    // Install all of this type
    sourcePath = sourceBase;
    r.log(`Adding all ${type}s...`);
  } else {
    // Find the specific component
    sourcePath = findComponent(sourceBase, name);
    if (!sourcePath) {
      r.error(
        `Component not found: ${type}/${name}`,
        `Run \`cckit list ${type}\` to see available components`
      );
      process.exit(1);
    }
  }

  const destBase = join(process.cwd(), config.destDir);

  // Special handling for settings (copies as settings.json)
  if (type === "settings" && name) {
    const settingsSource = sourcePath.endsWith(".json") ? sourcePath : join(sourcePath, `${name}.json`);
    if (!existsSync(settingsSource)) {
      r.error(`Settings file not found: ${settingsSource}`);
      process.exit(1);
    }
    const settingsDest = join(process.cwd(), ".claude", "settings.json");

    if (existsSync(settingsDest) && !flags.yes) {
      const ok = await confirm(".claude/settings.json already exists. Overwrite?");
      if (!ok) {
        r.log("Cancelled.");
        return;
      }
    }

    mkdirSync(join(process.cwd(), ".claude"), { recursive: true });
    if (!flags.dryRun) {
      copyFileSync(settingsSource, settingsDest);
    }
    r.success(`${flags.dryRun ? "(dry run) " : ""}Installed ${name} settings → .claude/settings.json`);
    return;
  }

  // Special handling for templates
  if (type === "template" && name) {
    const templateSource = join(sourcePath, "CLAUDE.md");
    if (!existsSync(templateSource)) {
      r.error(`Template CLAUDE.md not found at ${templateSource}`);
      process.exit(1);
    }
    const dest = join(process.cwd(), "CLAUDE.md");

    if (existsSync(dest) && !flags.yes) {
      const ok = await confirm("CLAUDE.md already exists. Overwrite?");
      if (!ok) {
        r.log("Cancelled.");
        return;
      }
    }

    if (!flags.dryRun) {
      copyFileSync(templateSource, dest);
    }
    r.success(`${flags.dryRun ? "(dry run) " : ""}Installed ${name} template → CLAUDE.md`);
    return;
  }

  // Special handling for MCP configs
  if (type === "mcp") {
    const mcpSource = sourcePath.endsWith(".json") ? sourcePath : join(sourcePath, `${name}.json`);
    if (!existsSync(mcpSource)) {
      r.error(`MCP config not found: ${mcpSource}`);
      process.exit(1);
    }
    const dest = join(process.cwd(), ".mcp.json");
    r.log(`To add this MCP server, merge the config into your .mcp.json or run:`);
    const mcpContent = readFileSync(mcpSource, "utf-8");
    r.log(`  claude mcp add-json <name> '${mcpContent.trim()}'`);
    return;
  }

  // General install: copy directory tree
  if (statSync(sourcePath).isDirectory()) {
    const destDir = name ? join(destBase, name) : destBase;
    const plans = planInstall(sourcePath, destDir);

    if (plans.length === 0) {
      r.log("Nothing to install.");
      return;
    }

    r.log(`\nPlanned: ${plans.filter((p) => p.action === "create").length} create, ${plans.filter((p) => p.action === "skip").length} skip\n`);

    if (!flags.yes) {
      const ok = await confirm("Proceed?");
      if (!ok) {
        r.log("Cancelled.");
        return;
      }
    }

    const result = executeInstall(plans, flags.dryRun);

    // Make shell scripts executable
    if (!flags.dryRun) {
      for (const plan of plans) {
        if (plan.destination.endsWith(".sh") || plan.destination.endsWith(".py")) {
          try {
            chmodSync(plan.destination, 0o755);
          } catch {
            // Non-critical
          }
        }
      }
    }

    r.success(`\nDone: ${result.created} created, ${result.overwritten} overwritten, ${result.skipped} skipped`);
  } else {
    // Single file
    const destFile = join(destBase, name ? name : sourcePath.split("/").pop()!);
    mkdirSync(join(destBase), { recursive: true });
    if (!flags.dryRun) {
      copyFileSync(sourcePath, destFile);
    }
    r.success(`${flags.dryRun ? "(dry run) " : ""}Installed ${destFile}`);
  }
}

function findComponent(baseDir: string, name: string): string {
  // Direct match
  const direct = join(baseDir, name);
  if (existsSync(direct)) return direct;

  // With extension
  for (const ext of [".json", ".md", ".sh", ".py"]) {
    const withExt = join(baseDir, name + ext);
    if (existsSync(withExt)) return withExt;
  }

  // Search subdirectories
  const entries = readdirSync(baseDir);
  for (const entry of entries) {
    const entryPath = join(baseDir, entry);
    if (statSync(entryPath).isDirectory()) {
      const nested = join(entryPath, name);
      if (existsSync(nested)) return nested;
    }
  }

  return "";
}
