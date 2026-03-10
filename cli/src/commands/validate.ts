/**
 * cckit validate — Check correctness of Claude Code configuration.
 */

import { validateProject } from "../lib/validator.js";
import * as r from "../lib/renderer.js";
import type { Flags } from "../types.js";

export async function runValidate(_args: string[], flags: Flags): Promise<void> {
  r.log("Validating Claude Code configuration...\n");

  const results = validateProject(process.cwd());

  if (flags.json) {
    r.output(results);
    return;
  }

  let passCount = 0;
  let warnCount = 0;
  let failCount = 0;

  for (const result of results) {
    const icon =
      result.status === "PASS" ? r.green("PASS") :
      result.status === "WARN" ? r.yellow("WARN") :
      r.red("FAIL");

    r.log(`  ${icon}  ${result.message}`);

    if (result.fix) {
      r.log(`         ${r.dim(result.fix)}`);
    }

    switch (result.status) {
      case "PASS": passCount++; break;
      case "WARN": warnCount++; break;
      case "FAIL": failCount++; break;
    }
  }

  r.log("");
  r.log(
    `Results: ${r.green(`${passCount} passed`)}, ${r.yellow(`${warnCount} warnings`)}, ${r.red(`${failCount} failed`)}`
  );

  if (failCount > 0) {
    r.log(`\nFix the ${failCount} failing check(s) above to improve your Claude Code setup.`);
    process.exit(1);
  } else if (warnCount > 0) {
    r.log("\nAll critical checks passed. Consider addressing the warnings above.");
  } else {
    r.success("All checks passed!");
  }
}
