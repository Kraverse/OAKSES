import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getEntryInput, getRegistryEntry, recommendTools, recommendToolsInput, searchRegistry, searchRegistryInput } from "./tools.js";

function asText(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

export function createOaksesMcpServer() {
  const server = new McpServer({
    name: "oakses",
    version: "0.1.0",
  });

  server.registerTool("recommend_tools", {
    description: "Analyze a developer task and return ranked MCP server and AI skill recommendations. Uses Groq when configured and local fallback otherwise. GitHub metadata may require network access.",
    inputSchema: recommendToolsInput,
  }, async ({ task }) => {
    try { return asText(await recommendTools(task)); }
    catch (error) { return { content: [{ type: "text" as const, text: error instanceof Error ? error.message : "Recommendation failed." }], isError: true }; }
  });

  server.registerTool("search_registry", {
    description: "Search OAKSES's curated local registry of MCP servers and AI skills.",
    inputSchema: searchRegistryInput,
  }, async ({ query }) => asText(searchRegistry(query)));

  server.registerTool("get_registry_entry", {
    description: "Get full details for one exact OAKSES registry entry ID.",
    inputSchema: getEntryInput,
  }, async ({ id }) => {
    try { return asText(getRegistryEntry(id)); }
    catch (error) { return { content: [{ type: "text" as const, text: error instanceof Error ? error.message : "Registry entry not found." }], isError: true }; }
  });

  return server;
}

export async function startOaksesMcpServer() {
  const server = createOaksesMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
