import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { benchmarkCases } from "./cases.js";
import { searchRegistry } from "../src/registry/search.js";

export interface BenchmarkMetrics {
  cases: number;
  top1Accuracy: number;
  recallAt3: number;
  meanReciprocalRank: number;
  averageLatencyMs: number;
}

export function calculateMetrics(ranks: Array<number | null>, latencies: number[]): BenchmarkMetrics {
  const count = ranks.length;
  if (count === 0) throw new Error("Benchmark requires at least one case.");
  const reciprocal = ranks.reduce((sum, rank) => sum + (rank === null ? 0 : 1 / rank), 0);
  return {
    cases: count,
    top1Accuracy: Number((ranks.filter((rank) => rank === 1).length / count).toFixed(3)),
    recallAt3: Number((ranks.filter((rank) => rank !== null && rank <= 3).length / count).toFixed(3)),
    meanReciprocalRank: Number((reciprocal / count).toFixed(3)),
    averageLatencyMs: Number((latencies.reduce((sum, value) => sum + value, 0) / count).toFixed(2)),
  };
}

export function runBenchmark() {
  const ranks: Array<number | null> = [];
  const latencies: number[] = [];
  const details = benchmarkCases.map((testCase) => {
    const started = performance.now();
    const results = searchRegistry(testCase.task);
    const latency = performance.now() - started;
    const position = results.findIndex((result) => result.entry.id === testCase.expectedId);
    const rank = position < 0 ? null : position + 1;
    ranks.push(rank);
    latencies.push(latency);
    return { task: testCase.task, expectedId: testCase.expectedId, rank, top3: results.slice(0, 3).map((item) => item.entry.id), latencyMs: Number(latency.toFixed(2)) };
  });
  return { metrics: calculateMetrics(ranks, latencies), details };
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) console.log(JSON.stringify(runBenchmark(), null, 2));
