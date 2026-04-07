import { readFile } from "fs/promises";
import { REGISTRY_PATH } from "../constants.js";
import type { Registry, RegistryEntry } from "../types.js";
import { atomicWrite } from "./fs-utils.js";

const EMPTY_REGISTRY: Registry = { version: 1, entries: {} };

export async function loadRegistry(): Promise<Registry> {
  try {
    const raw = await readFile(REGISTRY_PATH, "utf-8");
    return JSON.parse(raw) as Registry;
  } catch (err: unknown) {
    if (isNodeError(err) && err.code === "ENOENT") {
      return { ...EMPTY_REGISTRY, entries: {} };
    }
    throw err;
  }
}

export async function saveRegistry(registry: Registry): Promise<void> {
  await atomicWrite(REGISTRY_PATH, JSON.stringify(registry, null, 2));
}

export function addEntry(registry: Registry, entry: RegistryEntry): Registry {
  return {
    ...registry,
    entries: { ...registry.entries, [entry.name]: entry },
  };
}

export function removeEntry(registry: Registry, name: string): Registry {
  const { [name]: _removed, ...rest } = registry.entries;
  return { ...registry, entries: rest };
}

function isNodeError(err: unknown): err is NodeJS.ErrnoException {
  return err instanceof Error && "code" in err;
}
