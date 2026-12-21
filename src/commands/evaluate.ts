import { analyzeTask, type TaskAnalysis, type AnalysisProvider } from "../analyzer/task-analyzer.js";
import { fetchRepositoryMetadata } from "../github/repository.js";
import { scoreMatch, type RankedMatch } from "../ranking/scoring.js";
import { searchRegistry } from "../registry/search.js";

export interface EvaluationResult {
  task: string;
  status: "ranked" | "no_matches";
  analysis: TaskAnalysis;
  analysisProvider: AnalysisProvider;
  weights: { relevance: 40; popularity: 25; maintenance: 20; documentation: 15 };
  recommendations: RankedMatch[];
}

export async function runEvaluation(task: string): Promise<EvaluationResult> {
  const normalizedTask = task.trim();
  if (!normalizedTask) throw new Error("Task description cannot be empty.");

  const { analysis, provider } = await analyzeTask(normalizedTask);
  const discoveryQuery = [
    normalizedTask,
    ...analysis.categories,
    ...analysis.keywords,
    ...analysis.requirements,
  ].join(" ");
  const matches = searchRegistry(discoveryQuery);
  if (matches.length === 0) {
    return {
      task: normalizedTask,
      status: "no_matches",
      analysis,
      analysisProvider: provider,
      weights: { relevance: 40, popularity: 25, maintenance: 20, documentation: 15 },
      recommendations: [],
    };
  }

  const maxRelevance = matches[0]!.score;
  const evaluated = await Promise.all(matches.map(async (match) => {
    try {
      const metadata = await fetchRepositoryMetadata(match.entry.repository);
      return scoreMatch(match, maxRelevance, metadata);
    } catch (error) {
      return scoreMatch(
        match,
        maxRelevance,
        null,
        error instanceof Error ? error.message : "Metadata lookup failed",
      );
    }
  }));

  evaluated.sort((a, b) => {
    if (a.total === null && b.total !== null) return 1;
    if (a.total !== null && b.total === null) return -1;
    return (b.total ?? -1) - (a.total ?? -1) || b.relevance - a.relevance;
  });

  const active = evaluated.filter((item) => !item.metadata?.archived);
  const archived = evaluated.filter((item) => item.metadata?.archived);
  return {
    task: normalizedTask,
    status: "ranked",
    analysis,
    analysisProvider: provider,
    weights: { relevance: 40, popularity: 25, maintenance: 20, documentation: 15 },
    recommendations: [...active, ...archived],
  };
}
