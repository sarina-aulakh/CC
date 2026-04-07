/**
 * Generates src/catalog.json from the local official marketplace checkout.
 * Run automatically as `prebuild` step.
 */
import { readdir, readFile, writeFile } from "fs/promises";
import { join, dirname } from "path";
import { homedir } from "os";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const OFFICIAL_MKT_DIR = join(
  homedir(),
  ".claude",
  "plugins",
  "marketplaces",
  "claude-plugins-official"
);

interface PluginJson {
  name?: string;
  description?: string;
  version?: string;
  author?: { name?: string; email?: string } | string;
  keywords?: string[];
}

interface CatalogEntry {
  name: string;
  description: string;
  author: string;
  marketplace: "plugins" | "external_plugins";
  keywords: string[];
}

async function readPluginsFrom(
  dir: string,
  marketplace: "plugins" | "external_plugins"
): Promise<CatalogEntry[]> {
  const results: CatalogEntry[] = [];
  let entries: { name: string }[];
  try {
    entries = await readdir(dir, { withFileTypes: true }).then((e) =>
      e.filter((x) => x.isDirectory() && !x.name.startsWith("."))
    );
  } catch {
    console.warn(`Warning: could not read ${dir}`);
    return results;
  }

  for (const entry of entries) {
    const manifestPath = join(dir, entry.name, ".claude-plugin", "plugin.json");
    try {
      const raw = await readFile(manifestPath, "utf-8");
      const manifest = JSON.parse(raw) as PluginJson;
      const author =
        typeof manifest.author === "string"
          ? manifest.author
          : manifest.author?.name ?? "Unknown";
      results.push({
        name: manifest.name ?? entry.name,
        description: manifest.description ?? "",
        author,
        marketplace,
        keywords: manifest.keywords ?? [],
      });
    } catch {
      // No plugin.json — try README fallback
      const description = await readmeDescription(join(dir, entry.name));
      results.push({
        name: entry.name,
        description,
        author: "Anthropic",
        marketplace,
        keywords: entry.name.split("-"),
      });
    }
  }
  return results;
}

async function readmeDescription(pluginDir: string): Promise<string> {
  try {
    const raw = await readFile(join(pluginDir, "README.md"), "utf-8");
    // First non-empty, non-heading line after the title
    const lines = raw.split("\n").map((l) => l.trim());
    for (const line of lines) {
      if (line && !line.startsWith("#") && !line.startsWith("!")) {
        return line.replace(/[_*`]/g, "").slice(0, 120);
      }
    }
  } catch {
    // no README
  }
  return "";
}

async function main(): Promise<void> {
  const [plugins, external] = await Promise.all([
    readPluginsFrom(join(OFFICIAL_MKT_DIR, "plugins"), "plugins"),
    readPluginsFrom(join(OFFICIAL_MKT_DIR, "external_plugins"), "external_plugins"),
  ]);

  const catalog = [...plugins, ...external];
  const outPath = join(__dirname, "..", "src", "catalog.json");
  await writeFile(outPath, JSON.stringify(catalog, null, 2));
  console.log(`Built catalog with ${catalog.length} entries -> ${outPath}`);
}

main().catch((err) => {
  console.error("build-catalog failed:", err);
  process.exit(1);
});
