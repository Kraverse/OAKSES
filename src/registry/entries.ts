import type { RegistryEntry } from "./types.js";

/**
 * Small, manually curated seed registry.
 * Popularity and maintenance metrics are intentionally not stored here;
 * a later phase will retrieve those from GitHub instead of guessing.
 */
export const registryEntries: RegistryEntry[] = [
  {
    id: "github-mcp-server",
    name: "GitHub MCP Server",
    kind: "mcp-server",
    description: "Official GitHub MCP server for working with repositories, issues, pull requests, and other GitHub resources.",
    repository: "https://github.com/github/github-mcp-server",
    homepage: "https://github.com/github/github-mcp-server",
    categories: ["development", "github", "version-control"],
    tags: ["github", "git", "repository", "repositories", "issues", "pull requests", "pull-request", "code review", "version control"],
    source: "curated",
  },
  {
    id: "supabase-mcp",
    name: "Supabase MCP Server",
    kind: "mcp-server",
    description: "MCP server for interacting with Supabase projects, databases, and platform features.",
    repository: "https://github.com/supabase-community/supabase-mcp",
    homepage: "https://github.com/supabase-community/supabase-mcp",
    categories: ["database", "backend", "supabase"],
    tags: ["supabase", "database", "postgres", "postgresql", "sql", "backend", "auth", "authentication", "storage"],
    source: "curated",
  },
  {
    id: "context7",
    name: "Context7",
    kind: "mcp-server",
    description: "Provides up-to-date library documentation and code examples to AI coding assistants.",
    repository: "https://github.com/upstash/context7",
    homepage: "https://context7.com/",
    categories: ["documentation", "development"],
    tags: ["context7", "documentation", "docs", "library", "libraries", "api reference", "framework", "frameworks", "code examples"],
    source: "curated",
  },
  {
    id: "playwright-mcp",
    name: "Playwright MCP",
    kind: "mcp-server",
    description: "Browser automation through Playwright, enabling AI assistants to interact with web pages.",
    repository: "https://github.com/microsoft/playwright-mcp",
    homepage: "https://github.com/microsoft/playwright-mcp",
    categories: ["browser-automation", "testing", "web"],
    tags: ["playwright", "browser", "browser automation", "automation", "testing", "e2e", "end-to-end", "web testing"],
    source: "curated",
  },
  {
    id: "anthropic-skills",
    name: "Anthropic Skills",
    kind: "skill",
    description: "A collection of skills for Claude covering reusable workflows and domain-specific tasks.",
    repository: "https://github.com/anthropics/skills",
    homepage: "https://github.com/anthropics/skills",
    categories: ["skills", "workflow", "claude"],
    tags: ["anthropic", "claude", "skills", "skill", "workflow", "document", "documents", "creative", "analysis"],
    source: "curated",
  },
  {
    id: "vercel-agent-skills",
    name: "Vercel Agent Skills",
    kind: "skill",
    description: "Agent skills from Vercel for frontend development and web application workflows.",
    repository: "https://github.com/vercel-labs/agent-skills",
    homepage: "https://github.com/vercel-labs/agent-skills",
    categories: ["skills", "frontend", "web-development"],
    tags: ["vercel", "frontend", "front end", "react", "next.js", "nextjs", "web development", "ui", "react best practices"],
    source: "curated",
  },
];
