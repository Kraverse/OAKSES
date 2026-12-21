import { copyFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { RegistryEntry } from "../registry/types.js";

export interface ClaudeMcpConfig {
  command: string;
  args: string[];
  env?: Record<string, string>;
}

const supported: Record<string, ClaudeMcpConfig> = {
  context7: { command: "npx", args: ["-y", "@upstash/context7-mcp"] },
  "playwright-mcp": { command: "npx", args: ["-y", "@playwright/mcp@latest"] },
};

export function getClaudeMcpConfig(entry: RegistryEntry): ClaudeMcpConfig | null {
  if (entry.kind !== "mcp-server") return null;
  const config = supported[entry.id];
  return config ? structuredClone(config) : null;
}

export function mergeClaudeConfig(
  current: unknown,
  id: string,
  config: ClaudeMcpConfig,
): Record<string, unknown> {
  if (current !== undefined && (current === null || typeof current !== "object" || Array.isArray(current))) {
    throw new Error("Existing Claude configuration must be a JSON object.");
  }
  const root = (current ?? {}) as Record<string, unknown>;
  const servers = root.mcpServers;
  if (servers !== undefined && (servers === null || typeof servers !== "object" || Array.isArray(servers))) {
    throw new Error("Existing mcpServers must be a JSON object.");
  }
  const existing = (servers ?? {}) as Record<string, unknown>;
  if (Object.hasOwn(existing, id)) throw new Error(`MCP server "${id}" already exists. No changes were made.`);
  return { ...root, mcpServers: { ...existing, [id]: config } };
}

export function getClaudeConfigPath(scope: "project" | "user", cwd = process.cwd(), home = process.env.HOME ?? process.env.USERPROFILE ?? ""): string {
  if (scope === "project") return join(cwd, ".mcp.json");
  if (!home) throw new Error("Cannot determine the home directory for user-level Claude Code configuration.");
  return join(home, ".claude.json");
}

export async function installClaudeConfig(path: string, next: Record<string, unknown>): Promise<string | null> {
  await mkdir(dirname(path), { recursive: true });
  let backup: string | null = null;
  try {
    await readFile(path, "utf8");
    backup = `${path}.oakses-${new Date().toISOString().replace(/[:.]/g, "-")}.bak`;
    await copyFile(path, backup);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const temp = `${path}.oakses-tmp`;
  try {
    await writeFile(temp, `${JSON.stringify(next, null, 2)}\n`, { encoding: "utf8", mode: 0o600, flag: "wx" });
    await rename(temp, path);
  } catch (error) {
    const { unlink } = await import("node:fs/promises");
    await unlink(temp).catch(() => undefined);
    throw error;
  }
  return backup;
}
