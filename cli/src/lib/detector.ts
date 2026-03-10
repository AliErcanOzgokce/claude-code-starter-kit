/**
 * Auto-detect project type from files present in the working directory.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ProjectDetection } from "../types.js";

interface DetectorRule {
  type: string;
  check: (dir: string) => ProjectDetection | null;
}

function readJsonField(filePath: string, field: string): unknown {
  try {
    const content = JSON.parse(readFileSync(filePath, "utf-8"));
    return content[field];
  } catch {
    return undefined;
  }
}

function hasAnyDep(dir: string, deps: string[]): boolean {
  const pkgPath = join(dir, "package.json");
  if (!existsSync(pkgPath)) return false;

  const allDeps = {
    ...(readJsonField(pkgPath, "dependencies") as Record<string, string> | undefined),
    ...(readJsonField(pkgPath, "devDependencies") as Record<string, string> | undefined),
  };

  return deps.some((d) => d in allDeps);
}

const detectors: DetectorRule[] = [
  {
    type: "mobile",
    check(dir) {
      if (existsSync(join(dir, "pubspec.yaml"))) {
        return { type: "mobile", confidence: 0.9, reason: "Flutter project (pubspec.yaml)" };
      }
      if (hasAnyDep(dir, ["react-native", "expo"])) {
        return { type: "mobile", confidence: 0.9, reason: "React Native/Expo dependencies" };
      }
      return null;
    },
  },
  {
    type: "web-frontend",
    check(dir) {
      if (hasAnyDep(dir, ["next", "react", "vue", "svelte", "@angular/core"])) {
        return { type: "web-frontend", confidence: 0.85, reason: "Frontend framework dependencies" };
      }
      return null;
    },
  },
  {
    type: "fullstack",
    check(dir) {
      // Monorepo indicators
      const hasWorkspaces = readJsonField(join(dir, "package.json"), "workspaces");
      if (hasWorkspaces) {
        return { type: "fullstack", confidence: 0.8, reason: "npm workspaces detected" };
      }
      if (existsSync(join(dir, "turbo.json")) || existsSync(join(dir, "nx.json"))) {
        return { type: "fullstack", confidence: 0.85, reason: "Monorepo tool config found" };
      }
      return null;
    },
  },
  {
    type: "devops-infra",
    check(dir) {
      const tfFiles = ["main.tf", "terraform.tf", "variables.tf"];
      if (tfFiles.some((f) => existsSync(join(dir, f)))) {
        return { type: "devops-infra", confidence: 0.9, reason: "Terraform files found" };
      }
      if (existsSync(join(dir, "docker-compose.yml")) || existsSync(join(dir, "docker-compose.yaml"))) {
        return { type: "devops-infra", confidence: 0.6, reason: "Docker Compose found" };
      }
      if (existsSync(join(dir, "k8s")) || existsSync(join(dir, "kubernetes"))) {
        return { type: "devops-infra", confidence: 0.8, reason: "Kubernetes directory found" };
      }
      return null;
    },
  },
  {
    type: "data-science",
    check(dir) {
      if (existsSync(join(dir, "notebooks")) || existsSync(join(dir, "data"))) {
        if (existsSync(join(dir, "pyproject.toml")) || existsSync(join(dir, "requirements.txt"))) {
          return { type: "data-science", confidence: 0.7, reason: "Python project with notebooks/data directories" };
        }
      }
      if (hasAnyDep(dir, ["pandas", "numpy", "scikit-learn", "tensorflow", "torch"])) {
        return { type: "data-science", confidence: 0.85, reason: "ML/data dependencies found" };
      }
      return null;
    },
  },
  {
    type: "cli-tool",
    check(dir) {
      const pkg = join(dir, "package.json");
      if (existsSync(pkg) && readJsonField(pkg, "bin")) {
        return { type: "cli-tool", confidence: 0.7, reason: "package.json has bin field" };
      }
      return null;
    },
  },
  {
    type: "open-source-lib",
    check(dir) {
      const pkg = join(dir, "package.json");
      if (existsSync(pkg)) {
        const isPrivate = readJsonField(pkg, "private");
        const hasMain = readJsonField(pkg, "main") || readJsonField(pkg, "exports");
        if (!isPrivate && hasMain) {
          return { type: "open-source-lib", confidence: 0.6, reason: "Publishable package with exports" };
        }
      }
      return null;
    },
  },
  {
    type: "backend-api",
    check(dir) {
      if (existsSync(join(dir, "Cargo.toml"))) {
        return { type: "backend-api", confidence: 0.6, reason: "Rust project (Cargo.toml)" };
      }
      if (existsSync(join(dir, "go.mod"))) {
        return { type: "backend-api", confidence: 0.6, reason: "Go project (go.mod)" };
      }
      if (hasAnyDep(dir, ["express", "fastify", "hono", "koa", "@nestjs/core"])) {
        return { type: "backend-api", confidence: 0.8, reason: "Backend framework dependencies" };
      }
      if (existsSync(join(dir, "pyproject.toml")) || existsSync(join(dir, "requirements.txt"))) {
        return { type: "backend-api", confidence: 0.5, reason: "Python project" };
      }
      return null;
    },
  },
];

export function detectProjectType(dir: string): ProjectDetection[] {
  const results: ProjectDetection[] = [];

  for (const detector of detectors) {
    const result = detector.check(dir);
    if (result) {
      results.push(result);
    }
  }

  // Sort by confidence (highest first)
  results.sort((a, b) => b.confidence - a.confidence);

  // If nothing detected, suggest generic
  if (results.length === 0) {
    results.push({
      type: "generic",
      confidence: 0.3,
      reason: "No specific project type detected",
    });
  }

  return results;
}
