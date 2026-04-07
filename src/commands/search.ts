import { createRequire } from "module";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import chalk from "chalk";
import { loadRegistry } from "../lib/registry.js";
import { printError } from "../ui/errors.js";
import type { CatalogEntry } from "../types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

interface SearchOptions {
  limit?: string;
}

export async function searchCommand(
  query: string,
  options: SearchOptions
): Promise<void> {
  try {
    const limit = parseInt(options.limit ?? "10", 10);
    const q = query.toLowerCase();

    let catalog: CatalogEntry[] = [];
    try {
      catalog = require(join(__dirname, "..", "catalog.json")) as CatalogEntry[];
    } catch {
      console.log(chalk.yellow("Warning: catalog.json not found. Run npm run build to generate it."));
    }

    const registry = await loadRegistry();
    const installed = new Set(Object.keys(registry.entries));

    interface Scored { entry: CatalogEntry; score: number }

    const scored: Scored[] = catalog
      .map((entry) => {
        let score = 0;
        const name = entry.name.toLowerCase();
        const desc = entry.description.toLowerCase();
        const keywords = (entry.keywords ?? []).map((k) => k.toLowerCase());

        if (name === q) score += 100;
        else if (name.includes(q)) score += 50;
        if (desc.includes(q)) score += 20;
        if (keywords.some((k) => k.includes(q))) score += 30;

        return { entry, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    if (scored.length === 0) {
      console.log(`No plugins found matching ${chalk.cyan(query)}`);
      return;
    }

    console.log(`\nResults for ${chalk.cyan(query)} (${scored.length} found)\n`);

    for (const { entry } of scored) {
      const badge = installed.has(entry.name) ? chalk.green(" [installed]") : "";
      const author =
        typeof entry.author === "string" ? entry.author : "Unknown";
      console.log(
        `${chalk.bold(entry.name)}${badge} ${chalk.dim(`by ${author}`)}`
      );
      console.log(`  ${entry.description}`);
      if (entry.keywords && entry.keywords.length > 0) {
        console.log(chalk.dim(`  tags: ${entry.keywords.join(", ")}`));
      }
      console.log();
    }
  } catch (err) {
    printError(err);
    process.exit(1);
  }
}
