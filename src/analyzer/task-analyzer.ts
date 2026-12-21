import { z } from "zod";

const taskAnalysisSchema = z.object({
  summary: z.string().min(1).max(500),
  categories: z.array(z.string().min(1).max(80)).max(8),
  keywords: z.array(z.string().min(1).max(80)).max(20),
  requirements: z.array(z.string().min(1).max(160)).max(10),
});

export type TaskAnalysis = z.infer<typeof taskAnalysisSchema>;
export type AnalysisProvider = "groq" | "keyword-fallback";

const STOP_WORDS = new Set(["a", "an", "and", "build", "create", "for", "from", "i", "in", "my", "of", "the", "to", "with"]);

const CATEGORY_TERMS: Record<string, string[]> = {
  database: ["database", "db", "postgres", "postgresql", "sql", "supabase", "mongodb", "mysql"],
  backend: ["backend", "api", "server", "authentication", "auth", "storage"],
  frontend: ["frontend", "ui", "ux", "react", "nextjs", "next.js", "website", "web app"],
  testing: ["test", "testing", "e2e", "playwright", "browser automation"],
  documentation: ["documentation", "docs", "library", "api reference"],
  github: ["github", "git", "repository", "pull request", "issue", "code review"],
  "ai-development": ["ai", "llm", "rag", "chatbot", "embedding", "agent", "mcp"],
  deployment: ["deploy", "deployment", "hosting", "vercel", "cloudflare", "render"],
};

function unique(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim().toLowerCase()).filter(Boolean))];
}

export function analyzeTaskFallback(task: string): TaskAnalysis {
  const normalized = task.trim().toLowerCase();
  const categories = Object.entries(CATEGORY_TERMS)
    .filter(([, terms]) => terms.some((term) => normalized.includes(term)))
    .map(([category]) => category);
  const keywords = unique(
    normalized
      .replace(/[^a-z0-9.+#-]+/g, " ")
      .split(/\s+/)
      .filter((term) => term.length > 1 && !STOP_WORDS.has(term)),
  ).slice(0, 20);

  return {
    summary: task.trim(),
    categories,
    keywords,
    requirements: [],
  };
}

export async function analyzeTask(
  task: string,
  options: { apiKey?: string; model?: string; fetchImpl?: typeof fetch } = {},
): Promise<{ analysis: TaskAnalysis; provider: AnalysisProvider }> {
  const apiKey = options.apiKey ?? process.env.GROQ_API_KEY;
  if (!apiKey) return { analysis: analyzeTaskFallback(task), provider: "keyword-fallback" };

  const fetchImpl = options.fetchImpl ?? fetch;
  const model = options.model ?? process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";

  try {
    const response = await fetchImpl("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "Analyze a developer task for tool discovery. Return JSON only with summary (string), categories (string array), keywords (string array), and requirements (string array). Use concise, concrete terms. Do not recommend products or tools.",
          },
          { role: "user", content: task },
        ],
      }),
      signal: AbortSignal.timeout(12_000),
    });

    if (!response.ok) throw new Error(`Groq API returned status ${response.status}.`);
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const raw = payload.choices?.[0]?.message?.content;
    if (!raw) throw new Error("Groq returned an empty analysis.");
    const analysis = taskAnalysisSchema.parse(JSON.parse(raw));
    return { analysis, provider: "groq" };
  } catch {
    return { analysis: analyzeTaskFallback(task), provider: "keyword-fallback" };
  }
}
