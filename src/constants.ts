import { homedir } from "os";
import { join } from "path";

export const CLAUDE_DIR = join(homedir(), ".claude");
export const PLUGINS_DIR = join(CLAUDE_DIR, "plugins", "marketplaces");
export const OFFICIAL_MKT_DIR = join(PLUGINS_DIR, "claude-plugins-official");
export const OFFICIAL_PLUGINS_DIR = join(OFFICIAL_MKT_DIR, "plugins");
export const OFFICIAL_EXTERNAL_DIR = join(OFFICIAL_MKT_DIR, "external_plugins");
export const USER_MKT_DIR = join(PLUGINS_DIR, "user");
export const USER_PLUGINS_DIR = join(USER_MKT_DIR, "plugins");
export const CC_DIR = join(CLAUDE_DIR, "cc");
export const REGISTRY_PATH = join(CC_DIR, "registry.json");

export const OFFICIAL_MKT_REMOTE =
  "https://github.com/anthropics/claude-plugins-official.git";
export const GITHUB_BASE = "https://github.com";
