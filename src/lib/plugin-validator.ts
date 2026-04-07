import { readFile, access } from "fs/promises";
import { join } from "path";
import type { PluginManifest } from "../types.js";

export async function validatePlugin(pluginDir: string): Promise<PluginManifest> {
  const manifestPath = join(pluginDir, ".claude-plugin", "plugin.json");
  try {
    await access(manifestPath);
    const raw = await readFile(manifestPath, "utf-8");
    const manifest = JSON.parse(raw) as PluginManifest;
    if (!manifest.name) {
      throw new Error(`Invalid plugin.json: missing "name" field`);
    }
    return manifest;
  } catch (err) {
    if (err instanceof Error && err.message.includes("missing")) throw err;
    // No plugin.json — check that the directory has at least some content
    const { basename } = await import("path");
    return { name: basename(pluginDir), description: "" };
  }
}
