/**
 * Configuration loading with proper precedence:
 * CLI flags > env vars > project config > global config > defaults
 */

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

export interface CcKitConfig {
  templateDir?: string;
  defaultProjectType?: string;
}

const GLOBAL_CONFIG_PATH = join(homedir(), ".cckit", "config.json");
const PROJECT_CONFIG_NAME = ".cckit.json";

function readJsonSafe<T>(path: string): T | null {
  try {
    if (!existsSync(path)) return null;
    const content = readFileSync(path, "utf-8");
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

export function loadConfig(projectDir: string = process.cwd()): CcKitConfig {
  const defaults: CcKitConfig = {};

  const globalConfig = readJsonSafe<CcKitConfig>(GLOBAL_CONFIG_PATH) ?? {};
  const projectConfig =
    readJsonSafe<CcKitConfig>(join(projectDir, PROJECT_CONFIG_NAME)) ?? {};

  // Env var overrides
  const envOverrides: CcKitConfig = {};
  if (process.env["CCKIT_TEMPLATE_DIR"]) {
    envOverrides.templateDir = process.env["CCKIT_TEMPLATE_DIR"];
  }
  if (process.env["CCKIT_DEFAULT_PROJECT_TYPE"]) {
    envOverrides.defaultProjectType = process.env["CCKIT_DEFAULT_PROJECT_TYPE"];
  }

  return { ...defaults, ...globalConfig, ...projectConfig, ...envOverrides };
}

export function getKitRoot(): string {
  // The kit root is the parent directory of the cli/ directory
  // When installed via npm, this resolves to the package root
  // For development, use CCKIT_ROOT env var or default to parent of cli/
  if (process.env["CCKIT_ROOT"]) {
    return process.env["CCKIT_ROOT"];
  }

  // Walk up from this file to find the repo root (contains claude-md-templates/)
  let dir = new URL(".", import.meta.url).pathname;
  for (let i = 0; i < 5; i++) {
    if (existsSync(join(dir, "claude-md-templates"))) {
      return dir;
    }
    dir = join(dir, "..");
  }

  // Fallback: assume npm global install structure
  return join(homedir(), ".cckit", "kit");
}
