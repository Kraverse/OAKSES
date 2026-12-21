import { describe, expect, it } from "vitest";
import { runRecommendation } from "../src/commands/recommend.js";

describe("runRecommendation", () => {
  it("preserves a valid task description", () => {
    expect(runRecommendation("Build a Supabase database").task).toBe("Build a Supabase database");
  });

  it("returns relevant registry matches", () => {
    const result = runRecommendation("Use Supabase for my database");
    expect(result.status).toBe("matched");
    expect(result.recommendations[0]?.id).toBe("supabase-mcp");
  });

  it("returns an empty result when there are no matches", () => {
    const result = runRecommendation("Write a poem about mountains");
    expect(result.status).toBe("no_matches");
    expect(result.recommendations).toHaveLength(0);
  });

  it("rejects an empty task description", () => {
    expect(() => runRecommendation("   ")).toThrow("Task description cannot be empty.");
  });
});
