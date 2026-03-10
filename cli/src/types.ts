export type ComponentType = "hook" | "skill" | "agent" | "mcp" | "template" | "settings" | "workflow";

export interface Component {
  name: string;
  type: ComponentType;
  description: string;
  path: string;
  category?: string;
}

export interface ProjectDetection {
  type: string;
  confidence: number;
  reason: string;
}

export interface ValidationResult {
  check: string;
  status: "PASS" | "WARN" | "FAIL";
  message: string;
  fix?: string;
}

export interface Flags {
  yes: boolean;
  json: boolean;
  quiet: boolean;
  dryRun: boolean;
  noColor: boolean;
  help: boolean;
  version: boolean;
  type?: string;
}

export interface InitOptions {
  projectType?: string;
  components?: string[];
  targetDir: string;
}
