export { runInfo } from "./commands/info.js";
export { runRecommendation } from "./commands/recommend.js";
export { runSearch } from "./commands/search.js";
export { registryEntries } from "./registry/entries.js";
export { getRegistryEntry, searchRegistry } from "./registry/search.js";
export type { RecommendationResult } from "./commands/recommend.js";
export type { RegistryEntry, RegistryKind, RegistryMatch } from "./registry/types.js";

export { fetchRepositoryMetadata, parseGitHubRepositoryUrl, calculateStarsPerMonth } from "./github/repository.js";
export type { GitHubRepositoryMetadata } from "./github/types.js";
export { runEvaluation } from "./commands/evaluate.js";
export type { EvaluationResult } from "./commands/evaluate.js";
export { assessTrust, scoreMaintenance, scoreMatch, scorePopularity } from "./ranking/scoring.js";
export type { RankedMatch, TrustAssessment } from "./ranking/scoring.js";
export { analyzeTask, analyzeTaskFallback } from "./analyzer/task-analyzer.js";
export type { TaskAnalysis, AnalysisProvider } from "./analyzer/task-analyzer.js";
