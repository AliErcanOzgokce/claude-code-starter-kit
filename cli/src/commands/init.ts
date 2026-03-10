/**
 * cckit init — Interactive project setup wizard.
 * Auto-detects project type and scaffolds Claude Code configuration.
 */

import { existsSync, readFileSync, copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { detectProjectType } from "../lib/detector.js";
import { getKitRoot } from "../lib/config.js";
import { installFile } from "../lib/installer.js";
import * as r from "../lib/renderer.js";
import type { Flags } from "../types.js";

const PROJECT_TYPES = [
  "web-frontend",
  "backend-api",
  "fullstack",
  "mobile",
  "data-science",
  "devops-infra",
  "open-source-lib",
  "cli-tool",
  "generic",
] as const;

async function prompt(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function confirm(message: string, defaultYes = true): Promise<boolean> {
  const hint = defaultYes ? "[Y/n]" : "[y/N]";
  const answer = await prompt(`${message} ${hint} `);
  if (answer === "") return defaultYes;
  return answer.toLowerCase().startsWith("y");
}

export async function runInit(args: string[], flags: Flags): Promise<void> {
  const targetDir = flags.dryRun ? process.cwd() : process.cwd();
  const kitRoot = getKitRoot();

  r.log("Initializing Claude Code configuration...\n");

  // Step 1: Detect or choose project type
  let projectType: string;
  const detections = detectProjectType(targetDir);

  if (args[0] && PROJECT_TYPES.includes(args[0] as (typeof PROJECT_TYPES)[number])) {
    projectType = args[0];
    r.success(`Using specified project type: ${r.bold(projectType)}`);
  } else if (flags.yes && detections.length > 0) {
    projectType = detections[0]!.type;
    r.success(`Auto-detected: ${r.bold(projectType)} (${detections[0]!.reason})`);
  } else {
    // Show detection results and ask
    if (detections.length > 0 && detections[0]!.confidence > 0.5) {
      r.log(`Detected project type: ${r.bold(detections[0]!.type)} (${detections[0]!.reason})`);
      if (!flags.yes) {
        const ok = await confirm(`Use ${detections[0]!.type}?`);
        if (ok) {
          projectType = detections[0]!.type;
        } else {
          projectType = await chooseType();
        }
      } else {
        projectType = detections[0]!.type;
      }
    } else {
      r.log("Could not auto-detect project type.\n");
      if (flags.yes) {
        projectType = "generic";
      } else {
        projectType = await chooseType();
      }
    }
  }

  // Step 2: Plan what to install
  const templatePath = join(kitRoot, "claude-md-templates", projectType, "CLAUDE.md");
  const claudeMdDest = join(targetDir, "CLAUDE.md");

  if (!existsSync(templatePath)) {
    r.error(
      `Template not found: ${templatePath}`,
      `Available types: ${PROJECT_TYPES.join(", ")}`
    );
    process.exit(1);
  }

  const plans: Array<{ description: string; action: () => void }> = [];

  // CLAUDE.md
  if (existsSync(claudeMdDest)) {
    r.warn("CLAUDE.md already exists — will not overwrite");
  } else {
    plans.push({
      description: `Create CLAUDE.md from ${projectType} template`,
      action: () => installFile(templatePath, claudeMdDest, flags.dryRun),
    });
  }

  // .claude directory
  const claudeDir = join(targetDir, ".claude");
  if (!existsSync(claudeDir)) {
    plans.push({
      description: "Create .claude/ directory",
      action: () => {
        if (!flags.dryRun) mkdirSync(claudeDir, { recursive: true });
      },
    });
  }

  // Step 3: Show plan and confirm
  if (plans.length === 0) {
    r.log("Nothing to do — project is already configured.");
    return;
  }

  r.log("\nPlanned actions:");
  for (const plan of plans) {
    r.log(`  ${r.green("+")} ${plan.description}`);
  }
  r.log("");

  if (!flags.yes && !flags.dryRun) {
    const ok = await confirm("Proceed?");
    if (!ok) {
      r.log("Cancelled.");
      process.exit(0);
    }
  }

  // Step 4: Execute
  for (const plan of plans) {
    plan.action();
  }

  if (flags.dryRun) {
    r.log("\n(dry run — no files were written)");
  } else {
    r.success("\nClaude Code configuration initialized!");
    r.log(`\nNext steps:`);
    r.log(`  1. Edit ${r.bold("CLAUDE.md")} — replace all TODO: customize sections`);
    r.log(`  2. Run ${r.bold("cckit add hook security")} to add security hooks`);
    r.log(`  3. Run ${r.bold("cckit validate")} to check your configuration`);
  }
}

async function chooseType(): Promise<string> {
  r.log("Available project types:\n");
  for (let i = 0; i < PROJECT_TYPES.length; i++) {
    r.log(`  ${r.bold(String(i + 1))}. ${PROJECT_TYPES[i]}`);
  }
  r.log("");

  const answer = await prompt("Choose a number (1-9): ");
  const idx = parseInt(answer, 10) - 1;

  if (idx >= 0 && idx < PROJECT_TYPES.length) {
    return PROJECT_TYPES[idx]!;
  }

  r.warn("Invalid choice, using generic template");
  return "generic";
}
