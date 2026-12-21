import { describe, expect, it } from "vitest";
import { getRegistryEntry, searchRegistry } from "../src/mcp/tools.js";
import { createOaksesMcpServer } from "../src/mcp/server.js";

describe("OAKSES MCP interface", () => {
  it("searches the local registry", () => {
    const result = searchRegistry("supabase database");
    expect(result.results.length).toBeGreaterThan(0);
    expect(result.results[0]?.entry.id).toBe("supabase-mcp");
  });

  it("retrieves a registry entry by exact ID", () => {
    expect(getRegistryEntry("context7").id).toBe("context7");
  });

  it("creates the MCP server without starting stdio", () => {
    expect(createOaksesMcpServer()).toBeDefined();
  });
});
