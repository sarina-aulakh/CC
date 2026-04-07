import { rm } from "fs/promises";
import chalk from "chalk";
import { resolvePlugin } from "../lib/plugin-resolver.js";
import {
  loadRegistry,
  saveRegistry,
  addEntry,
} from "../lib/registry.js";
import { validatePlugin } from "../lib/plugin-validator.js";
import { clonePlugin, cloneUrl } from "../lib/git.js";
import { ensureDir } from "../lib/fs-utils.js";
import { createSpinner } from "../ui/spinner.js";
import { printError, AlreadyInstalledError } from "../ui/errors.js";
import type { RegistryEntry } from "../types.js";

interface InstallOptions {
  url?: string;
}

export async function installCommand(plugin: string, options: InstallOptions): Promise<void> {
  try {
    const spec = resolvePlugin(plugin, options.url);
    const registry = await loadRegistry();

    if (registry.entries[spec.pluginName]) {
      throw new AlreadyInstalledError(spec.pluginName);
    }

    const spinner = createSpinner(`Installing ${chalk.cyan(spec.pluginName)}...`);
    spinner.start();

    let version: string | null = null;
    let gitRemote: string | null = null;

    try {
      if (spec.source.kind === "official") {
        const manifest = await validatePlugin(spec.targetDir);
        version = manifest.version ?? null;
      } else if (spec.source.kind === "github") {
        await ensureDir(spec.targetDir);
        const { owner, repo, ref } = spec.source;
        gitRemote = `https://github.com/${owner}/${repo}.git`;
        await clonePlugin(owner, repo, spec.targetDir, ref);
        const manifest = await validatePlugin(spec.targetDir);
        version = manifest.version ?? null;
      } else {
        // local / arbitrary URL
        await ensureDir(spec.targetDir);
        gitRemote = spec.source.url;
        await cloneUrl(spec.source.url, spec.targetDir);
        const manifest = await validatePlugin(spec.targetDir);
        version = manifest.version ?? null;
      }
    } catch (err) {
      spinner.fail();
      if (spec.source.kind !== "official") {
        await rm(spec.targetDir, { recursive: true, force: true });
      }
      throw err;
    }

    const now = new Date().toISOString();
    const entry: RegistryEntry = {
      name: spec.pluginName,
      marketplace: spec.marketplace,
      installPath: spec.targetDir,
      source: spec.source,
      version,
      installedAt: now,
      updatedAt: now,
      gitRemote,
    };

    await saveRegistry(addEntry(registry, entry));
    spinner.succeed(`Installed ${chalk.green(spec.pluginName)}${version ? chalk.dim(` v${version}`) : ""}`);
    console.log(chalk.dim(`  Location: ${spec.targetDir}`));
  } catch (err) {
    printError(err);
    process.exit(1);
  }
}
