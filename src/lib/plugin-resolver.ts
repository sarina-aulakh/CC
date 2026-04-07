import { createRequire } from "module";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import {
  OFFICIAL_PLUGINS_DIR,
  OFFICIAL_EXTERNAL_DIR,
  USER_PLUGINS_DIR,
} from "../constants.js";
import type { InstallSource, InstallSpec, CatalogEntry } from "../types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function loadCatalog(): CatalogEntry[] {
  try {
    return require(join(__dirname, "..", "catalog.json")) as CatalogEntry[];
  } catch {
    return [];
  }
}

export function resolvePlugin(input: string, localUrl?: string): InstallSpec {
  // --url override: treat as local/arbitrary git URL
  if (localUrl) {
    const pluginName = input;
    return {
      pluginName,
      source: { kind: "local", url: localUrl },
      targetDir: join(USER_PLUGINS_DIR, pluginName),
      marketplace: "user",
    };
  }

  // github:owner/repo#ref
  if (input.startsWith("github:")) {
    return resolveGithub(input.slice("github:".length));
  }

  // owner/repo or owner/repo#ref (contains exactly one slash)
  const slashCount = (input.match(/\//g) ?? []).length;
  if (slashCount === 1) {
    return resolveGithub(input);
  }

  // bare name — check official catalog
  const catalog = loadCatalog();
  const found = catalog.find((e) => e.name === input);
  if (found) {
    const dir =
      found.marketplace === "external_plugins"
        ? OFFICIAL_EXTERNAL_DIR
        : OFFICIAL_PLUGINS_DIR;
    return {
      pluginName: found.name,
      source: { kind: "official", pluginName: found.name },
      targetDir: join(dir, found.name),
      marketplace: "claude-plugins-official",
    };
  }

  throw new Error(
    `Unknown plugin "${input}". ` +
      `Use "owner/repo" for GitHub plugins or check available plugins with: cc search ${input}`
  );
}

function resolveGithub(spec: string): InstallSpec {
  // owner/repo#ref
  const [pathPart, ref] = spec.split("#") as [string, string | undefined];
  const parts = pathPart.split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error(
      `Invalid GitHub plugin spec "${spec}". Expected format: owner/repo or owner/repo#ref`
    );
  }
  const [owner, repo] = parts as [string, string];
  const pluginName = repo;
  const source: InstallSource = ref
    ? { kind: "github", owner, repo, ref }
    : { kind: "github", owner, repo };
  return {
    pluginName,
    source,
    targetDir: join(USER_PLUGINS_DIR, pluginName),
    marketplace: "user",
  };
}
