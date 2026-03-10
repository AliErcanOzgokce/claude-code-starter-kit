/**
 * cckit update — Pull latest templates from GitHub.
 */

import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { getKitRoot } from "../lib/config.js";
import * as r from "../lib/renderer.js";
import type { Flags } from "../types.js";

export async function runUpdate(_args: string[], flags: Flags): Promise<void> {
  const kitRoot = getKitRoot();

  if (!existsSync(kitRoot)) {
    r.error(
      "Kit root not found",
      "Run `cckit install` first, or set CCKIT_ROOT to your clone of the repo"
    );
    process.exit(1);
  }

  // Check if kit root is a git repo
  try {
    execSync("git rev-parse --is-inside-work-tree", {
      cwd: kitRoot,
      stdio: "pipe",
    });
  } catch {
    r.error(
      "Kit root is not a git repository",
      `Cannot auto-update ${kitRoot}. Clone the repo and set CCKIT_ROOT.`
    );
    process.exit(1);
  }

  const spinner = r.createSpinner("Checking for updates...");
  spinner.start();

  try {
    if (flags.dryRun) {
      execSync("git fetch --dry-run", { cwd: kitRoot, stdio: "pipe" });
      spinner.success("(dry run) Would pull latest changes");
      return;
    }

    // Fetch and check if there are updates
    execSync("git fetch", { cwd: kitRoot, stdio: "pipe" });

    const local = execSync("git rev-parse HEAD", { cwd: kitRoot, encoding: "utf-8" }).trim();
    const remote = execSync("git rev-parse @{u}", { cwd: kitRoot, encoding: "utf-8" }).trim();

    if (local === remote) {
      spinner.success("Already up to date");
      return;
    }

    // Pull the latest changes
    execSync("git pull --ff-only", { cwd: kitRoot, stdio: "pipe" });

    const newLocal = execSync("git rev-parse --short HEAD", { cwd: kitRoot, encoding: "utf-8" }).trim();
    spinner.success(`Updated to ${newLocal}`);

    // Show what changed
    const log = execSync(`git log --oneline ${local}..HEAD`, {
      cwd: kitRoot,
      encoding: "utf-8",
    }).trim();

    if (log) {
      r.log("\nChanges:");
      for (const line of log.split("\n")) {
        r.log(`  ${line}`);
      }
    }
  } catch (err) {
    spinner.fail("Update failed");
    r.error(
      `Git pull failed in ${kitRoot}`,
      "Check for local changes or merge conflicts"
    );
    process.exit(1);
  }
}
