/**
 * cckit install — Install components to ~/.claude/ (global) or .claude/ (project).
 */

import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { createInterface } from "node:readline";
import { getKitRoot } from "../lib/config.js";
import * as r from "../lib/renderer.js";
import type { Flags } from "../types.js";

async function confirm(message: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  return new Promise((resolve) => {
    rl.question(`${message} [Y/n] `, (answer) => {
      rl.close();
      resolve(answer.trim() === "" || answer.toLowerCase().startsWith("y"));
    });
  });
}

export async function runInstall(args: string[], flags: Flags): Promise<void> {
  const scope = args[0] === "global" ? "global" : "project";
  const targetBase = scope === "global"
    ? join(homedir(), ".claude")
    : join(process.cwd(), ".claude");

  const kitRoot = getKitRoot();

  r.log(`Installing to ${r.bold(scope)} scope: ${targetBase}\n`);

  const components = [
    { name: "skills", source: join(kitRoot, "skills"), dest: join(targetBase, "skills") },
  ];

  let installed = 0;

  for (const comp of components) {
    if (!existsSync(comp.source)) {
      r.warn(`Source not found: ${comp.source}`);
      continue;
    }

    if (!flags.yes) {
      const ok = await confirm(`Install ${comp.name} to ${comp.dest}?`);
      if (!ok) continue;
    }

    if (!flags.dryRun) {
      copyDirRecursive(comp.source, comp.dest);
    }
    r.success(`${flags.dryRun ? "(dry run) " : ""}Installed ${comp.name}`);
    installed++;
  }

  if (installed > 0) {
    r.success(`\nInstalled ${installed} component(s) to ${targetBase}`);
  } else {
    r.log("Nothing was installed.");
  }
}

function copyDirRecursive(source: string, dest: string): void {
  mkdirSync(dest, { recursive: true });

  const entries = readdirSync(source);
  for (const entry of entries) {
    if (entry === "README.md") continue;

    const srcPath = join(source, entry);
    const destPath = join(dest, entry);
    const stat = statSync(srcPath);

    if (stat.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
      if (entry.endsWith(".sh") || entry.endsWith(".py")) {
        chmodSync(destPath, 0o755);
      }
    }
  }
}
