import { describe, expect, it } from "vitest";
import { getClaudeMcpConfig, mergeClaudeConfig } from "../src/config/claude-code.js";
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
  });
});
