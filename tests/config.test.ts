import { describe, expect, it } from "vitest";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getClaudeMcpConfig, installClaudeConfig, mergeClaudeConfig } from "../src/config/claude-code.js";
import { registryEntries } from "../src/registry/entries.js";

describe("Claude Code configuration", () => {
  it("provides explicit launch config only for supported MCP servers", () => {
    expect(getClaudeMcpConfig(registryEntries.find((entry) => entry.id === "context7")!)).toMatchObject({ command: "npx" });
    expect(getClaudeMcpConfig(registryEntries.find((entry) => entry.id === "anthropic-skills")!)).toBeNull();
    expect(getClaudeMcpConfig(registryEntries.find((entry) => entry.id === "github-mcp-server")!)).toBeNull();
  });

  it("preserves unrelated settings and existing servers", () => {
    const result = mergeClaudeConfig({ theme: "dark", mcpServers: { existing: { command: "node" } } }, "context7", { command: "npx", args: ["-y", "@upstash/context7-mcp"] });
    expect(result.theme).toBe("dark");
    expect((result.mcpServers as Record<string, unknown>).existing).toEqual({ command: "node" });
  });

  it("refuses collisions and malformed config", () => {
    expect(() => mergeClaudeConfig({ mcpServers: { context7: {} } }, "context7", { command: "npx", args: [] })).toThrow(/already exists/);
    expect(() => mergeClaudeConfig([], "context7", { command: "npx", args: [] })).toThrow(/JSON object/);
    expect(() => mergeClaudeConfig({ mcpServers: [] }, "context7", { command: "npx", args: [] })).toThrow(/mcpServers/);
  });

  it("backs up an existing file and writes the merged configuration", async () => {
    const dir = await mkdtemp(join(tmpdir(), "oakses-config-"));
    try {
      const path = join(dir, ".mcp.json");
      await writeFile(path, JSON.stringify({ custom: true, mcpServers: { existing: { command: "node" } } }));
      const next = mergeClaudeConfig(JSON.parse(await readFile(path, "utf8")), "context7", { command: "npx", args: ["-y", "@upstash/context7-mcp"] });
      const backup = await installClaudeConfig(path, next);
      expect(backup).not.toBeNull();
      expect(JSON.parse(await readFile(path, "utf8"))).toMatchObject({ custom: true, mcpServers: { existing: { command: "node" }, context7: { command: "npx" } } });
      expect(await readdir(dir)).toContain(backup!.split(/[\\/]/).pop());
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("creates a new config without a backup when no file exists", async () => {
    const dir = await mkdtemp(join(tmpdir(), "oakses-config-"));
    try {
      const path = join(dir, ".mcp.json");
      const backup = await installClaudeConfig(path, { mcpServers: {} });
      expect(backup).toBeNull();
      expect(JSON.parse(await readFile(path, "utf8"))).toEqual({ mcpServers: {} });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
