export interface BenchmarkCase {
  task: string;
  expectedId: string;
}

export const benchmarkCases: BenchmarkCase[] = [
  { task: "Manage GitHub repositories, pull requests, issues, and code reviews", expectedId: "github-mcp-server" },
  { task: "Build a backend with Supabase authentication and PostgreSQL database", expectedId: "supabase-mcp" },
  { task: "Find current documentation and examples for JavaScript libraries", expectedId: "context7" },
  { task: "Automate browser workflows and run end-to-end web tests", expectedId: "playwright-mcp" },
  { task: "Use reusable Claude skills for document creation and analysis", expectedId: "anthropic-skills" },
  { task: "Improve React and Next.js frontend code using agent skills", expectedId: "vercel-agent-skills" },
];
