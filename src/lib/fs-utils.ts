import { mkdir, writeFile, rename } from "fs/promises";
import { dirname } from "path";

export async function ensureDir(dir: string): Promise<void> {
  await mkdir(dir, { recursive: true });
}

export async function atomicWrite(
  filePath: string,
  data: string
): Promise<void> {
  const tmp = filePath + ".tmp";
  await ensureDir(dirname(filePath));
  await writeFile(tmp, data, "utf-8");
  await rename(tmp, filePath);
}
