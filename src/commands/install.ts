import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { getClaudeConfigPath, getClaudeMcpConfig, installClaudeConfig, mergeClaudeConfig } from "../config/claude-code.js";
import { runInfo } from "./info.js";

export interface InstallOptions { scope?: "project" | "user"; dryRun?: boolean; yes?: boolean }

export async function runInstall(id: string, options: InstallOptions = {}) {
  const entry = runInfo(id);
  const server = getClaudeMcpConfig(entry);
  if (!server) throw new Error(`No verified Claude Code launch configuration is available for "${id}". Manual setup required; nothing was changed.`);
  const scope = options.scope ?? "project";
  const path = getClaudeConfigPath(scope);
  let current: unknown;
  try { current = JSON.parse(await readFile(path, "utf8")); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      if (error instanceof SyntaxError) throw new Error(`Existing config at ${path} is not valid JSON. Fix it manually; nothing was changed.`);
      throw error;
    }
  }
  const next = mergeClaudeConfig(current, id, server);
  const preview = JSON.stringify(next, null, 2);
  console.log(`Claude Code ${scope} config: ${path}`);
  console.log("Preview (complete resulting JSON):");
  console.log(preview);
  if (options.dryRun) return { path, preview, installed: false, backup: null };
  if (!options.yes) {
    const rl = createInterface({ input: stdin, output: stdout });
    try {
      const answer = await rl.question("Write this configuration? [y/N] ");
      if (!/^y(es)?$/i.test(answer.trim())) return { path, preview, installed: false, backup: null };
    } finally { rl.close(); }
  }
  const backup = await installClaudeConfig(path, next);
  console.log(backup ? `Backup created: ${backup}` : "No existing config to back up.");
  console.log("Claude Code configuration updated. Restart or reload Claude Code to use the server.");
  return { path, preview, installed: true, backup };
}
