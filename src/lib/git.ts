import { simpleGit } from "simple-git";
import { GITHUB_BASE } from "../constants.js";

// Prevent git from hanging waiting for credentials in non-interactive environments
process.env["GIT_TERMINAL_PROMPT"] = "0";

export async function clonePlugin(
  owner: string,
  repo: string,
  targetDir: string,
  ref?: string
): Promise<void> {
  const url = `${GITHUB_BASE}/${owner}/${repo}.git`;
  await cloneUrl(url, targetDir, ref);
}

export async function cloneUrl(
  url: string,
  targetDir: string,
  ref?: string
): Promise<void> {
  const cloneArgs = ["--depth", "1"];
  if (ref) cloneArgs.push("--branch", ref);
  try {
    await simpleGit().clone(url, targetDir, cloneArgs);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Git clone failed for ${url}: ${msg}`);
  }
}

export async function pullLatest(repoDir: string): Promise<void> {
  try {
    await simpleGit(repoDir).pull();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Git pull failed in ${repoDir}: ${msg}`);
  }
}

export async function getRemoteUrl(repoDir: string): Promise<string | null> {
  try {
    const git = simpleGit(repoDir);
    const remotes = await git.getRemotes(true);
    const origin = remotes.find((r) => r.name === "origin");
    return origin?.refs.fetch ?? null;
  } catch {
    return null;
  }
}
