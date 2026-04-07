import { readFile, access } from "fs/promises";
import { join } from "path";
import chalk from "chalk";
import { loadRegistry, saveRegistry } from "../lib/registry.js";
import { pullLatest } from "../lib/git.js";
import { OFFICIAL_MKT_DIR } from "../constants.js";
import { createSpinner } from "../ui/spinner.js";
import { printError, PluginNotFoundError } from "../ui/errors.js";
import type { Registry, RegistryEntry, PluginManifest } from "../types.js";

export async function updateCommand(plugin?: string): Promise<void> {
  try {
    const registry = await loadRegistry();
    const entries = plugin
      ? [getEntry(registry, plugin)]
      : Object.values(registry.entries);

    if (entries.length === 0) {
      console.log(chalk.dim("No plugins to update. Run: cc install <plugin>"));
      return;
    }

    let updated = 0;
    let failed = 0;

    for (const entry of entries) {
      const spinner = createSpinner(`Updating ${chalk.cyan(entry.name)}...`);
      spinner.start();
      try {
        const pullDir =
          entry.marketplace === "claude-plugins-official"
            ? OFFICIAL_MKT_DIR
            : entry.installPath;

        if (!(await isGitRepo(pullDir))) {
          spinner.warn(
            `Skipped ${chalk.yellow(entry.name)}: marketplace is not a git checkout`
          );
          continue;
        }

        await pullLatest(pullDir);

        const newVersion = await readVersion(entry.installPath);
        entry.version = newVersion;
        entry.updatedAt = new Date().toISOString();

        spinner.succeed(`Updated ${chalk.green(entry.name)}${newVersion ? chalk.dim(` v${newVersion}`) : ""}`);
        updated++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        spinner.fail(`Failed to update ${chalk.red(entry.name)}: ${msg}`);
        failed++;
      }
    }

    await saveRegistry(registry);

    if (entries.length > 1) {
      console.log(`\n${chalk.green(updated)} updated, ${failed > 0 ? chalk.red(failed) : chalk.dim(failed)} failed`);
    }
  } catch (err) {
    printError(err);
    process.exit(1);
  }
}

async function isGitRepo(dir: string): Promise<boolean> {
  try {
    await access(join(dir, ".git"));
    return true;
  } catch {
    return false;
  }
}

function getEntry(registry: Registry, name: string): RegistryEntry {
  const entry = registry.entries[name];
  if (!entry) throw new PluginNotFoundError(name);
  return entry;
}

async function readVersion(pluginDir: string): Promise<string | null> {
  try {
    const raw = await readFile(join(pluginDir, ".claude-plugin", "plugin.json"), "utf-8");
    const manifest = JSON.parse(raw) as PluginManifest;
    return manifest.version ?? null;
  } catch {
    return null;
  }
}
