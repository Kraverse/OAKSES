import { describe, expect, it } from "vitest";
import type { GitHubRepositoryMetadata } from "../src/github/types.js";
import { assessTrust, scoreMaintenance, scorePopularity, scoreMatch } from "../src/ranking/scoring.js";
import type { RegistryMatch } from "../src/registry/types.js";

const metadata: GitHubRepositoryMetadata = {
  fullName: "owner/repo",
  url: "https://github.com/owner/repo",
  description: null,
  stars: 10_000,
  forks: 1_000,
  openIssues: 10,
  createdAt: "2020-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  lastPushAt: "2026-12-01T00:00:00Z",
  license: "MIT",
  archived: false,
  starsPerMonth: 100,
  checkedAt: "2026-12-21T00:00:00Z",
};

const match: RegistryMatch = {
  entry: {
    id: "sample",
    name: "Sample",
    kind: "mcp-server",
    description: "Sample repository",
    repository: metadata.url,
    homepage: metadata.url,
    categories: ["development"],
    tags: ["sample"],
    source: "curated",
  },
  score: 10,
  matchedTerms: ["sample"],
};

describe("ranking and trust scoring", () => {
  it("uses logarithmic popularity and keeps the score within 0–100", () => {
    expect(scorePopularity(metadata)).toBeGreaterThan(0);
    expect(scorePopularity(metadata)).toBeLessThanOrEqual(100);
  });

  it("scores recent maintenance higher than stale maintenance", () => {
    const now = new Date("2026-12-21T00:00:00Z");
    expect(scoreMaintenance("2026-12-01T00:00:00Z", now)).toBeGreaterThan(
      scoreMaintenance("2024-01-01T00:00:00Z", now)!,
    );
  });

  it("returns unknown when the push date is invalid", () => {
    expect(scoreMaintenance("not-a-date")).toBeNull();
  });

  it("flags archived and unlicensed repositories for review", () => {
    const result = assessTrust({ ...metadata, archived: true, license: null });
    expect(result.status).toBe("review");
    expect(result.warnings).toContain("Repository is archived");
    expect(result.warnings).toContain("No recognized license detected");
    expect(result.securityScan).toBe("not-scanned");
  });

  it("does not claim an unavailable repository is safe", () => {
    expect(assessTrust(null).status).toBe("review");
    expect(assessTrust(null).warnings).toContain("Security scan: Not scanned");
  });

  it("applies the agreed weights to a complete candidate", () => {
    const result = scoreMatch(match, 10, metadata);
    expect(result.relevance).toBe(100);
    expect(result.total).not.toBeNull();
    expect(result.metadataStatus).toBe("available");
  });

  it("keeps the total unknown when metadata is unavailable", () => {
    const result = scoreMatch(match, 10, null, "rate limited");
    expect(result.total).toBeNull();
    expect(result.metadataStatus).toBe("unavailable");
    expect(result.metadataError).toBe("rate limited");
  });
});
