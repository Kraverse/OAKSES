import { describe, expect, it } from "vitest";
import { calculateMetrics, runBenchmark } from "../benchmarks/run.js";

describe("discovery benchmark", () => {
  it("calculates top-1, recall@3, MRR and latency metrics", () => {
    expect(calculateMetrics([1, 2, null], [1, 2, 3])).toMatchObject({
      cases: 3, top1Accuracy: 0.333, recallAt3: 0.667, meanReciprocalRank: 0.5,
    });
  });

  it("runs the curated benchmark without network access", () => {
    const result = runBenchmark();
    expect(result.metrics.cases).toBeGreaterThanOrEqual(6);
    expect(result.details).toHaveLength(result.metrics.cases);
    expect(result.metrics.averageLatencyMs).toBeGreaterThanOrEqual(0);
  });
});
