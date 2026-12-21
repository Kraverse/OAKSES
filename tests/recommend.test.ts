import { describe, expect, it } from "vitest";
import { runRecommendation } from "../src/commands/recommend.js";

describe("runRecommendation", () => {
  it("preserves a valid task description", () => {
    expect(runRecommendation("Build a RAG chatbot").task).toBe("Build a RAG chatbot");
  });

  it("rejects an empty task description", () => {
    expect(() => runRecommendation("   ")).toThrow("Task description cannot be empty.");
  });
});
