/**
 * cckit list [type] — Show available templates and components.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { getKitRoot } from "../lib/config.js";
import * as r from "../lib/renderer.js";
import type { Component, ComponentType, Flags } from "../types.js";

const COMPONENT_DIRS: Record<string, { dir: string; type: ComponentType; descriptionSource: string }> = {
  template: { dir: "claude-md-templates", type: "template", descriptionSource: "CLAUDE.md" },
  hook: { dir: "hooks", type: "hook", descriptionSource: "*.sh|*.py" },
  skill: { dir: "skills", type: "skill", descriptionSource: "SKILL.md" },
  agent: { dir: "agents", type: "agent", descriptionSource: "*.md" },
  mcp: { dir: "mcp-configs", type: "mcp", descriptionSource: "*.json" },
  settings: { dir: "settings-templates", type: "settings", descriptionSource: "*.json" },
  workflow: { dir: "workflows", type: "workflow", descriptionSource: "*.md" },
};

function extractDescription(filePath: string): string {
  try {
    const content = readFileSync(filePath, "utf-8");

    // For SKILL.md, extract from YAML frontmatter
    if (filePath.endsWith("SKILL.md")) {
      const match = content.match(/description\s*:\s*(.+)/);
      return match ? match[1]!.trim() : "No description";
    }

    // For markdown files, use first non-heading non-empty line
    const lines = content.split("\n").filter((l) => l.trim() && !l.startsWith("#") && !l.startsWith("---"));
    return lines[0]?.trim().slice(0, 80) ?? "No description";
  } catch {
    return "No description";
  }
}

function scanComponents(kitRoot: string, filterType?: string): Component[] {
  const components: Component[] = [];

  for (const [key, config] of Object.entries(COMPONENT_DIRS)) {
    if (filterType && filterType !== key) continue;

    const baseDir = join(kitRoot, config.dir);
    if (!existsSync(baseDir)) continue;

    const entries = readdirSync(baseDir);

    for (const entry of entries) {
      const entryPath = join(baseDir, entry);
      const stat = statSync(entryPath);

      if (entry === "README.md") continue;

      if (stat.isDirectory()) {
        // Check for nested components (e.g., skills/development/code-review)
        const subEntries = readdirSync(entryPath);
        for (const sub of subEntries) {
          const subPath = join(entryPath, sub);
          if (statSync(subPath).isDirectory()) {
            const skillFile = join(subPath, "SKILL.md");
            if (existsSync(skillFile)) {
              components.push({
                name: sub,
                type: config.type,
                description: extractDescription(skillFile),
                path: subPath,
                category: entry,
              });
            }
          } else if (sub.endsWith(".md") && sub !== "README.md") {
            components.push({
              name: sub.replace(/\.md$/, ""),
              type: config.type,
              description: extractDescription(join(entryPath, sub)),
              path: join(entryPath, sub),
              category: entry,
            });
          } else if (sub.endsWith(".sh") || sub.endsWith(".py")) {
            components.push({
              name: sub,
              type: config.type,
              description: extractDescription(join(entryPath, sub)),
              path: join(entryPath, sub),
              category: entry,
            });
          }
        }

        // Also check for direct CLAUDE.md (templates)
        const claudeFile = join(entryPath, "CLAUDE.md");
        if (existsSync(claudeFile) && config.type === "template") {
          components.push({
            name: entry,
            type: config.type,
            description: `CLAUDE.md template for ${entry} projects`,
            path: claudeFile,
          });
        }
      } else if (entry.endsWith(".json")) {
        components.push({
          name: entry.replace(/\.json$/, ""),
          type: config.type,
          description: `${config.type} configuration`,
          path: entryPath,
        });
      } else if (entry.endsWith(".md") && entry !== "README.md") {
        components.push({
          name: entry.replace(/\.md$/, ""),
          type: config.type,
          description: extractDescription(entryPath),
          path: entryPath,
        });
      }
    }
  }

  return components;
}

export async function runList(args: string[], flags: Flags): Promise<void> {
  const kitRoot = getKitRoot();
  const filterType = flags.type ?? args[0];

  if (filterType && !(filterType in COMPONENT_DIRS)) {
    r.error(
      `Unknown type: ${filterType}`,
      `Available types: ${Object.keys(COMPONENT_DIRS).join(", ")}`
    );
    process.exit(2);
  }

  const components = scanComponents(kitRoot, filterType);

  if (components.length === 0) {
    r.warn(filterType ? `No ${filterType} components found` : "No components found");
    r.log(`Kit root: ${kitRoot}`);
    process.exit(0);
  }

  if (flags.json) {
    r.output(components.map(({ name, type, description, category }) => ({
      name,
      type,
      description,
      ...(category && { category }),
    })));
    return;
  }

  // Group by type
  const grouped = new Map<string, Component[]>();
  for (const comp of components) {
    const key = comp.type;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(comp);
  }

  for (const [type, items] of grouped) {
    r.log(`\n${r.bold(type.toUpperCase() + "S")} (${items.length})`);
    r.table(
      ["Name", "Category", "Description"],
      items.map((c) => [c.name, c.category ?? "—", c.description.slice(0, 60)])
    );
  }

  r.log(`\nTotal: ${components.length} components`);
}
