export type InstallSource =
  | { kind: "official"; pluginName: string }
  | { kind: "github"; owner: string; repo: string; ref?: string }
  | { kind: "local"; url: string };

export interface RegistryEntry {
  name: string;
  marketplace: string;
  installPath: string;
  source: InstallSource;
  version: string | null;
  installedAt: string;
  updatedAt: string;
  gitRemote: string | null;
}

export interface Registry {
  version: 1;
  entries: Record<string, RegistryEntry>;
}

export interface PluginManifest {
  name: string;
  description: string;
  version?: string;
  author?: { name: string; email?: string } | string;
  keywords?: string[];
}

export interface CatalogEntry {
  name: string;
  description: string;
  author: string;
  marketplace: "plugins" | "external_plugins";
  keywords?: string[];
}

export interface InstallSpec {
  pluginName: string;
  source: InstallSource;
  targetDir: string;
  marketplace: string;
}
