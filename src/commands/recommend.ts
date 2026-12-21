import { searchRegistry } from "../registry/search.js";

export interface RecommendationResult {
  task: string;
  status: "matched" | "no_matches";
  categories: string[];
  recommendations: Array<{
    id: string;
    name: string;
    kind: "mcp-server" | "skill";
    description: string;
    repository: string;
    score: number;
    matchedTerms: string[];
  }>;
}

export function runRecommendation(task: string): RecommendationResult {
  const normalizedTask = task.trim();
  if (!normalizedTask) throw new Error("Task description cannot be empty.");

  const matches = searchRegistry(normalizedTask).slice(0, 3);
  const recommendations = matches.map(({ entry, score, matchedTerms }) => ({
    id: entry.id,
    name: entry.name,
    kind: entry.kind,
    description: entry.description,
    repository: entry.repository,
    score,
    matchedTerms,
  }));

  return {
    task: normalizedTask,
    status: recommendations.length > 0 ? "matched" : "no_matches",
    categories: [...new Set(matches.flatMap(({ entry }) => entry.categories))],
    recommendations,
  };
}
