/**
 * File copy/merge logic for installing components into a project.
 */

import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import * as renderer from "./renderer.js";

export interface InstallPlan {
  source: string;
  destination: string;
  action: "create" | "overwrite" | "skip";
}

export function planInstall(
  sourceDir: string,
  destDir: string,
  overwrite = false
): InstallPlan[] {
  const plans: InstallPlan[] = [];

  function walk(dir: string): void {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const sourcePath = join(dir, entry);
      const stat = statSync(sourcePath);

      if (stat.isDirectory()) {
        walk(sourcePath);
      } else {
        const relPath = relative(sourceDir, sourcePath);
        const destPath = join(destDir, relPath);

        let action: InstallPlan["action"];
        if (!existsSync(destPath)) {
          action = "create";
        } else if (overwrite) {
          action = "overwrite";
        } else {
          action = "skip";
        }

        plans.push({ source: sourcePath, destination: destPath, action });
      }
    }
  }

  walk(sourceDir);
  return plans;
}

export function executeInstall(plans: InstallPlan[], dryRun = false): { created: number; overwritten: number; skipped: number } {
  let created = 0;
  let overwritten = 0;
  let skipped = 0;

  for (const plan of plans) {
    switch (plan.action) {
      case "create":
        if (!dryRun) {
          mkdirSync(dirname(plan.destination), { recursive: true });
          copyFileSync(plan.source, plan.destination);
        }
        renderer.success(`${dryRun ? "(dry run) " : ""}create ${plan.destination}`);
        created++;
        break;

      case "overwrite":
        if (!dryRun) {
          copyFileSync(plan.source, plan.destination);
        }
        renderer.warn(`${dryRun ? "(dry run) " : ""}overwrite ${plan.destination}`);
        overwritten++;
        break;

      case "skip":
        renderer.dim(`skip ${plan.destination} (already exists)`);
        skipped++;
        break;
    }
  }

  return { created, overwritten, skipped };
}

export function installFile(source: string, dest: string, dryRun = false): void {
  if (!dryRun) {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(source, dest);
  }
}

export function mergeJsonFile(source: string, dest: string, dryRun = false): void {
  if (!existsSync(dest)) {
    installFile(source, dest, dryRun);
    return;
  }

  if (dryRun) {
    renderer.log(`(dry run) merge ${source} → ${dest}`);
    return;
  }

  try {
    const existing = JSON.parse(readFileSync(dest, "utf-8"));
    const incoming = JSON.parse(readFileSync(source, "utf-8"));
    const merged = deepMerge(existing, incoming);
    writeFileSync(dest, JSON.stringify(merged, null, 2) + "\n");
    renderer.success(`merge ${dest}`);
  } catch {
    renderer.warn(`Could not merge ${dest}, copying instead`);
    copyFileSync(source, dest);
  }
}

function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    const sourceVal = source[key];
    const targetVal = target[key];

    if (
      sourceVal &&
      typeof sourceVal === "object" &&
      !Array.isArray(sourceVal) &&
      targetVal &&
      typeof targetVal === "object" &&
      !Array.isArray(targetVal)
    ) {
      result[key] = deepMerge(
        targetVal as Record<string, unknown>,
        sourceVal as Record<string, unknown>
      );
    } else {
      result[key] = sourceVal;
    }
  }
  return result;
}
