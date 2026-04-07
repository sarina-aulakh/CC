import { readdir, access } from "fs/promises";
import { join } from "path";
import chalk from "chalk";
import { loadRegistry } from "../lib/registry.js";
import { OFFICIAL_PLUGINS_DIR, OFFICIAL_EXTERNAL_DIR, USER_PLUGINS_DIR } from "../constants.js";
import { printTable } from "../ui/table.js";
import { printError } from "../ui/errors.js";

interface ListOptions {
  json?: boolean;
}

export async function listCommand(options: ListOptions): Promise<void> {
  try {
    const registry = await loadRegistry();

    if (options.json) {
      console.log(JSON.stringify(registry, null, 2));
      return;
    }

    const entries = Object.values(registry.entries);

    if (entries.length === 0) {
      console.log(chalk.dim("No plugins tracked by cc. Run: cc install <plugin>"));
    } else {
      console.log(chalk.bold("\nTracked plugins\n"));
      printTable(
        [
          { header: "Name", width: 28 },
          { header: "Version", width: 10 },
          { header: "Marketplace", width: 24 },
          { header: "Installed", width: 12 },
        ],
        entries.map((e) => [
          e.name,
          e.version ?? chalk.dim("—"),
          e.marketplace,
          e.installedAt.slice(0, 10),
        ])
      );
    }

    // Live scan for untracked plugins
    const tracked = new Set(Object.keys(registry.entries));
    const untracked: string[] = [];

    for (const dir of [OFFICIAL_PLUGINS_DIR, OFFICIAL_EXTERNAL_DIR, USER_PLUGINS_DIR]) {
      const names = await listDir(dir);
      for (const name of names) {
        if (!tracked.has(name)) {
          untracked.push(name);
        }
      }
    }

    if (untracked.length > 0) {
      console.log(chalk.bold("\nUntracked plugins") + chalk.dim(" (not in cc registry)\n"));
      for (const name of untracked) {
        console.log(chalk.dim(`  ${name}`));
      }
      console.log(chalk.dim(`\nRun: cc install <name> to track an untracked plugin`));
    }
  } catch (err) {
    printError(err);
    process.exit(1);
  }
}

async function listDir(dir: string): Promise<string[]> {
  try {
    await access(dir);
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory() && !e.name.startsWith("."))
      .map((e) => e.name);
  } catch {
    return [];
  }
}
