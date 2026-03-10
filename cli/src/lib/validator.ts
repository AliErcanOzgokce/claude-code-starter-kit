/**
 * Validate Claude Code project configuration.
 */

import { existsSync, readFileSync, statSync, accessSync, constants } from "node:fs";
import { join, extname } from "node:path";
import { readdirSync } from "node:fs";
import type { ValidationResult } from "../types.js";

export function validateProject(dir: string): ValidationResult[] {
  const results: ValidationResult[] = [];

  // Check CLAUDE.md exists and is non-empty
  results.push(checkClaudeMd(dir));

  // Check settings.json validity
  results.push(checkSettingsJson(dir));

  // Check hook scripts
  results.push(...checkHooks(dir));

  // Check skills
  results.push(...checkSkills(dir));

  // Check for secrets in CLAUDE.md
  results.push(checkSecretsInClaudeMd(dir));

  return results;
}

function checkClaudeMd(dir: string): ValidationResult {
  const claudeMdPath = join(dir, "CLAUDE.md");
  const altPath = join(dir, ".claude", "CLAUDE.md");

  if (existsSync(claudeMdPath)) {
    const content = readFileSync(claudeMdPath, "utf-8").trim();
    if (content.length === 0) {
      return {
        check: "CLAUDE.md exists and is non-empty",
        status: "FAIL",
        message: "CLAUDE.md exists but is empty",
        fix: "Add project instructions to CLAUDE.md, or run `cckit init` to generate one",
      };
    }
    return {
      check: "CLAUDE.md exists and is non-empty",
      status: "PASS",
      message: `CLAUDE.md found (${content.split("\n").length} lines)`,
    };
  }

  if (existsSync(altPath)) {
    return {
      check: "CLAUDE.md exists and is non-empty",
      status: "PASS",
      message: "CLAUDE.md found at .claude/CLAUDE.md",
    };
  }

  return {
    check: "CLAUDE.md exists and is non-empty",
    status: "FAIL",
    message: "No CLAUDE.md found in project root or .claude/",
    fix: "Run `cckit init` to create one",
  };
}

function checkSettingsJson(dir: string): ValidationResult {
  const settingsPath = join(dir, ".claude", "settings.json");

  if (!existsSync(settingsPath)) {
    return {
      check: "settings.json is valid JSON",
      status: "WARN",
      message: "No .claude/settings.json found (optional)",
      fix: "Run `cckit add settings <template>` to add one",
    };
  }

  try {
    JSON.parse(readFileSync(settingsPath, "utf-8"));
    return {
      check: "settings.json is valid JSON",
      status: "PASS",
      message: ".claude/settings.json is valid JSON",
    };
  } catch (err) {
    return {
      check: "settings.json is valid JSON",
      status: "FAIL",
      message: `.claude/settings.json has invalid JSON: ${err instanceof Error ? err.message : "parse error"}`,
      fix: "Fix the JSON syntax error in .claude/settings.json",
    };
  }
}

function checkHooks(dir: string): ValidationResult[] {
  const results: ValidationResult[] = [];
  const hooksDir = join(dir, ".claude", "hooks");

  if (!existsSync(hooksDir)) {
    return [
      {
        check: "Hook scripts exist and are executable",
        status: "WARN",
        message: "No .claude/hooks/ directory found (optional)",
      },
    ];
  }

  // Find all hook scripts referenced in settings.json
  const settingsPath = join(dir, ".claude", "settings.json");
  if (existsSync(settingsPath)) {
    try {
      const settingsContent = readFileSync(settingsPath, "utf-8");
      // Find all command references in hooks
      const commandMatches = settingsContent.match(/"command"\s*:\s*"([^"]+)"/g);
      if (commandMatches) {
        for (const match of commandMatches) {
          const cmdMatch = match.match(/"command"\s*:\s*"([^"]+)"/);
          if (!cmdMatch) continue;

          const command = cmdMatch[1]!;
          // Extract the script path from the command
          const parts = command.split(/\s+/);
          const scriptPath = parts.find((p) => p.endsWith(".sh") || p.endsWith(".py"));

          if (scriptPath) {
            const fullPath = join(dir, scriptPath);
            if (!existsSync(fullPath)) {
              results.push({
                check: `Hook script exists: ${scriptPath}`,
                status: "FAIL",
                message: `Hook script referenced in settings.json does not exist: ${scriptPath}`,
                fix: `Create the script at ${scriptPath} or remove the reference from settings.json`,
              });
            } else {
              // Check executable permission
              try {
                accessSync(fullPath, constants.X_OK);
                results.push({
                  check: `Hook script exists: ${scriptPath}`,
                  status: "PASS",
                  message: `${scriptPath} exists and is executable`,
                });
              } catch {
                results.push({
                  check: `Hook script executable: ${scriptPath}`,
                  status: "WARN",
                  message: `${scriptPath} exists but is not executable`,
                  fix: `Run: chmod +x ${scriptPath}`,
                });
              }
            }
          }
        }
      }
    } catch {
      // Settings.json parsing handled separately
    }
  }

  if (results.length === 0) {
    results.push({
      check: "Hook scripts exist and are executable",
      status: "PASS",
      message: "No hook scripts referenced in settings (or no settings.json)",
    });
  }

  return results;
}

function checkSkills(dir: string): ValidationResult[] {
  const results: ValidationResult[] = [];
  const skillsDir = join(dir, ".claude", "skills");

  if (!existsSync(skillsDir)) {
    return [
      {
        check: "Skills have valid frontmatter",
        status: "WARN",
        message: "No .claude/skills/ directory found (optional)",
      },
    ];
  }

  function walkSkills(currentDir: string): void {
    const entries = readdirSync(currentDir);
    for (const entry of entries) {
      const fullPath = join(currentDir, entry);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        walkSkills(fullPath);
      } else if (entry === "SKILL.md") {
        const content = readFileSync(fullPath, "utf-8");
        const hasFrontmatter = content.startsWith("---");

        if (!hasFrontmatter) {
          results.push({
            check: `SKILL.md frontmatter: ${fullPath}`,
            status: "WARN",
            message: `${fullPath} has no YAML frontmatter`,
            fix: "Add --- delimited frontmatter with at least a 'description' field",
          });
          continue;
        }

        const endIdx = content.indexOf("---", 3);
        if (endIdx === -1) {
          results.push({
            check: `SKILL.md frontmatter: ${fullPath}`,
            status: "FAIL",
            message: `${fullPath} has unclosed frontmatter`,
            fix: "Add closing --- to the frontmatter block",
          });
          continue;
        }

        const frontmatter = content.slice(3, endIdx);
        const hasDescription = /description\s*:/.test(frontmatter);

        if (!hasDescription) {
          results.push({
            check: `SKILL.md frontmatter: ${fullPath}`,
            status: "WARN",
            message: `${fullPath} is missing 'description' in frontmatter`,
            fix: "Add a description field — Claude uses it for auto-invocation",
          });
        } else {
          results.push({
            check: `SKILL.md frontmatter: ${fullPath}`,
            status: "PASS",
            message: `${fullPath} has valid frontmatter`,
          });
        }
      }
    }
  }

  walkSkills(skillsDir);

  if (results.length === 0) {
    results.push({
      check: "Skills have valid frontmatter",
      status: "PASS",
      message: "No SKILL.md files found in .claude/skills/",
    });
  }

  return results;
}

function checkSecretsInClaudeMd(dir: string): ValidationResult {
  const claudeMdPath = join(dir, "CLAUDE.md");
  if (!existsSync(claudeMdPath)) {
    return {
      check: "No secrets in CLAUDE.md",
      status: "PASS",
      message: "No CLAUDE.md to check",
    };
  }

  const content = readFileSync(claudeMdPath, "utf-8");
  const secretPatterns = [
    { pattern: /AKIA[0-9A-Z]{16}/, name: "AWS Access Key" },
    { pattern: /ghp_[A-Za-z0-9]{36}/, name: "GitHub token" },
    { pattern: /sk-[A-Za-z0-9]{48}/, name: "API key (sk-)" },
    { pattern: /-----BEGIN (RSA |EC )?PRIVATE KEY-----/, name: "Private key" },
    { pattern: /xox[baprs]-[A-Za-z0-9-]+/, name: "Slack token" },
  ];

  const found: string[] = [];
  for (const { pattern, name } of secretPatterns) {
    if (pattern.test(content)) {
      found.push(name);
    }
  }

  if (found.length > 0) {
    return {
      check: "No secrets in CLAUDE.md",
      status: "FAIL",
      message: `Potential secrets found in CLAUDE.md: ${found.join(", ")}`,
      fix: "Remove secrets from CLAUDE.md. Use environment variables instead.",
    };
  }

  return {
    check: "No secrets in CLAUDE.md",
    status: "PASS",
    message: "No secret patterns detected in CLAUDE.md",
  };
}
