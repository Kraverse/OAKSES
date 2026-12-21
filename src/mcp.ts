#!/usr/bin/env node

import { startOaksesMcpServer } from "./mcp/server.js";

startOaksesMcpServer().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "OAKSES MCP server failed to start.");
  process.exitCode = 1;
});
