export interface RecommendationResult {
  task: string;
  status: "foundation";
  categories: string[];
  recommendations: [];
}

export function runRecommendation(task: string): RecommendationResult {
  const normalizedTask = task.trim();

  if (!normalizedTask) {
    throw new Error("Task description cannot be empty.");
  }

  return {
    task: normalizedTask,
    status: "foundation",
    categories: [],
    recommendations: [],
  };
}
