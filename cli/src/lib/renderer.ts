/**
 * Terminal output utilities.
 * Data → stdout. Logs/errors/progress → stderr.
 * Colors only when TTY and NO_COLOR is not set.
 */

const isTTY = process.stdout.isTTY ?? false;
const useColor = isTTY && !process.env["NO_COLOR"];

// ANSI color codes
const colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function color(text: string, code: string): string {
  return useColor ? `${code}${text}${colors.reset}` : text;
}

export function bold(text: string): string {
  return color(text, colors.bold);
}

export function dim(text: string): string {
  return color(text, colors.dim);
}

export function red(text: string): string {
  return color(text, colors.red);
}

export function green(text: string): string {
  return color(text, colors.green);
}

export function yellow(text: string): string {
  return color(text, colors.yellow);
}

export function blue(text: string): string {
  return color(text, colors.blue);
}

export function cyan(text: string): string {
  return color(text, colors.cyan);
}

/** Print data to stdout (for piping and --json) */
export function output(data: unknown): void {
  process.stdout.write(
    typeof data === "string" ? data + "\n" : JSON.stringify(data, null, 2) + "\n"
  );
}

/** Print info message to stderr */
export function log(message: string): void {
  process.stderr.write(
    (useColor ? `${colors.blue}info${colors.reset} ` : "info: ") + message + "\n"
  );
}

/** Print success message to stderr */
export function success(message: string): void {
  const prefix = useColor ? `${colors.green}✓${colors.reset}` : "ok:";
  process.stderr.write(`${prefix} ${message}\n`);
}

/** Print warning to stderr */
export function warn(message: string): void {
  const prefix = useColor ? `${colors.yellow}⚠${colors.reset}` : "warn:";
  process.stderr.write(`${prefix} ${message}\n`);
}

/** Print error to stderr with optional fix hint */
export function error(message: string, hint?: string): void {
  const prefix = useColor ? `${colors.red}✗${colors.reset}` : "error:";
  process.stderr.write(`${prefix} ${message}\n`);
  if (hint) {
    process.stderr.write(`  ${dim(hint)}\n`);
  }
}

/** Print a table to stderr (human-friendly) */
export function table(headers: string[], rows: string[][]): void {
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...rows.map((r) => (r[i] ?? "").length))
  );

  const separator = widths.map((w) => "─".repeat(w + 2)).join("┼");
  const formatRow = (cells: string[]) =>
    cells.map((c, i) => ` ${(c ?? "").padEnd(widths[i]!)} `).join("│");

  process.stderr.write(formatRow(headers) + "\n");
  process.stderr.write(separator + "\n");
  for (const row of rows) {
    process.stderr.write(formatRow(row) + "\n");
  }
}

/** Simple spinner for long operations */
export function createSpinner(text: string) {
  const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
  let i = 0;
  let interval: ReturnType<typeof setInterval> | null = null;

  return {
    start() {
      if (!isTTY) {
        process.stderr.write(`... ${text}\n`);
        return;
      }
      interval = setInterval(() => {
        process.stderr.write(`\r${blue(frames[i % frames.length]!)} ${text}`);
        i++;
      }, 80);
    },
    success(msg?: string) {
      if (interval) clearInterval(interval);
      process.stderr.write(`\r${green("✓")} ${msg ?? text}\n`);
    },
    fail(msg?: string) {
      if (interval) clearInterval(interval);
      process.stderr.write(`\r${red("✗")} ${msg ?? text}\n`);
    },
  };
}
