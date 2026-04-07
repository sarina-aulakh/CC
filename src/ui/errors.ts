import chalk from "chalk";

export class PluginNotFoundError extends Error {
  constructor(name: string) {
    super(`Plugin "${name}" not found in registry. Run: cc install ${name}`);
    this.name = "PluginNotFoundError";
  }
}

export class AlreadyInstalledError extends Error {
  constructor(name: string) {
    super(`Plugin "${name}" is already installed. Run: cc update ${name}`);
    this.name = "AlreadyInstalledError";
  }
}

export class GitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GitError";
  }
}

export class InvalidPluginError extends Error {
  constructor(dir: string) {
    super(`"${dir}" is not a valid Claude Code plugin (missing .claude-plugin/plugin.json)`);
    this.name = "InvalidPluginError";
  }
}

export function printError(err: unknown): void {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(chalk.red("Error: ") + msg);
  if (process.env["DEBUG"] === "cc" && err instanceof Error && err.stack) {
    console.error(chalk.dim(err.stack));
  }
}
