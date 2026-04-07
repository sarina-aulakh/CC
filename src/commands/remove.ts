import { rm } from "fs/promises";
import { createInterface } from "readline";
import chalk from "chalk";
import { loadRegistry, saveRegistry, removeEntry } from "../lib/registry.js";
import { printError, PluginNotFoundError } from "../ui/errors.js";

interface RemoveOptions {
  force?: boolean;
}

export async function removeCommand(
  plugin: string,
  options: RemoveOptions
): Promise<void> {
  try {
    const registry = await loadRegistry();
    const entry = registry.entries[plugin];
    if (!entry) {
      throw new PluginNotFoundError(plugin);
    }

    if (!options.force) {
      const confirmed = await confirm(
        `Remove ${chalk.cyan(plugin)} from ${chalk.dim(entry.installPath)}? [y/N] `
      );
      if (!confirmed) {
        console.log("Aborted.");
        return;
      }
    }

    if (entry.marketplace === "claude-plugins-official") {
      console.log(
        chalk.yellow("Warning: ") +
          `Official plugins are part of the marketplace git checkout and won't be deleted.\n` +
          `To prevent Claude Code from loading this plugin, add it to:\n` +
          chalk.dim(`~/.claude/plugins/blocklist.json`)
      );
    } else {
      await rm(entry.installPath, { recursive: true, force: true });
    }

    await saveRegistry(removeEntry(registry, plugin));
    console.log(`Removed ${chalk.green(plugin)} from registry.`);
  } catch (err) {
    printError(err);
    process.exit(1);
  }
}

async function confirm(question: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === "y");
    });
  });
}
