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

import { calculateStarsPerMonth, parseGitHubRepositoryUrl } from "../src/github/repository.js";

describe("GitHub repository helpers", () => {
  it("parses a standard GitHub repository URL", () => {
    expect(parseGitHubRepositoryUrl("https://github.com/owner/project")).toEqual({
      owner: "owner",
      repo: "project",
    });
  });

  it("accepts a .git suffix", () => {
    expect(parseGitHubRepositoryUrl("https://github.com/owner/project.git").repo).toBe("project");
  });

  it("rejects non-GitHub hosts", () => {
    expect(() => parseGitHubRepositoryUrl("https://example.com/owner/project")).toThrow(
      "Only github.com repository URLs are supported.",
    );
  });

  it("calculates a non-negative lifetime average", () => {
    expect(calculateStarsPerMonth(120, "2025-12-21T00:00:00.000Z", new Date("2026-12-21T00:00:00.000Z"))).toBe(9.9);
  });
});
