import { describe, expect, it, vi } from "vitest";
import { analyzeTask, analyzeTaskFallback } from "../src/analyzer/task-analyzer.js";

describe("task analyzer", () => {
  it("extracts useful categories and keywords without an API key", () => {
    const result = analyzeTaskFallback("Build a RAG chatbot with Supabase authentication and Playwright testing");
    expect(result.categories).toContain("database");
    expect(result.categories).toContain("testing");
    expect(result.keywords).toContain("rag");
    expect(result.keywords).toContain("supabase");
  });

  it("uses keyword fallback when no Groq key is configured", async () => {
    const result = await analyzeTask("Build a Supabase database", { apiKey: "" });
    expect(result.provider).toBe("keyword-fallback");
    expect(result.analysis.categories).toContain("database");
  });

  it("uses Groq JSON output when the API returns valid analysis", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify({
        summary: "Build a RAG chatbot",
        categories: ["ai-development", "database"],
        keywords: ["rag", "vector search", "supabase"],
        requirements: ["vector storage"],
      }) } }],
    }), { status: 200 }));
    const result = await analyzeTask("Build a RAG chatbot", { apiKey: "test-key", fetchImpl });
    expect(result.provider).toBe("groq");
    expect(result.analysis.keywords).toContain("vector search");
  });

  it("falls back when Groq fails or returns invalid output", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response("unavailable", { status: 503 }));
    const result = await analyzeTask("Build a Supabase database", { apiKey: "test-key", fetchImpl });
    expect(result.provider).toBe("keyword-fallback");
    expect(result.analysis.categories).toContain("database");
  });
});
