import type { GitHubRepositoryMetadata } from "../github/types.js";
import type { RegistryMatch } from "../registry/types.js";

export interface TrustAssessment {
  status: "review" | "eligible";
  warnings: string[];
  securityScan: "not-scanned";
}

export interface RankedMatch {
  entry: RegistryMatch["entry"];
  relevance: number;
  popularity: number | null;
  maintenance: number | null;
  documentation: number | null;
  total: number | null;
  trust: TrustAssessment;
  metadataStatus: "available" | "unavailable";
  metadataError?: string;
  metadata?: GitHubRepositoryMetadata;
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value));
}

export function scorePopularity(metadata: GitHubRepositoryMetadata): number {
  // Log scaling prevents very large projects from overwhelming smaller candidates.
  const stars = (Math.log10(1 + metadata.stars) / Math.log10(100_001)) * 80;
  const forks = (Math.log10(1 + metadata.forks) / Math.log10(10_001)) * 20;
  return Math.round(clamp(stars + forks) * 10) / 10;
}

export function scoreMaintenance(lastPushAt: string, now = new Date()): number | null {
  const pushed = new Date(lastPushAt);
  if (Number.isNaN(pushed.getTime())) return null;
  const ageDays = Math.max(0, (now.getTime() - pushed.getTime()) / 86_400_000);
  if (ageDays <= 30) return 100;
  if (ageDays <= 90) return 85;
  if (ageDays <= 180) return 70;
  if (ageDays <= 365) return 50;
  if (ageDays <= 730) return 25;
  return 0;
}

export function assessTrust(metadata: GitHubRepositoryMetadata | null): TrustAssessment {
  if (!metadata) {
    return { status: "review", warnings: ["GitHub metadata unavailable", "Security scan: Not scanned"], securityScan: "not-scanned" };
  }

  const warnings: string[] = [];
  if (metadata.archived) warnings.push("Repository is archived");
  if (!metadata.license) warnings.push("No recognized license detected");
  warnings.push("Security scan: Not scanned");

  return {
    status: metadata.archived || !metadata.license ? "review" : "eligible",
    warnings,
    securityScan: "not-scanned",
  };
}

export function scoreMatch(
  match: RegistryMatch,
  maxRelevance: number,
  metadata: GitHubRepositoryMetadata | null,
  metadataError?: string,
): RankedMatch {
  const relevance = maxRelevance > 0 ? Math.round((match.score / maxRelevance) * 1000) / 10 : 0;
  if (!metadata) {
    return {
      entry: match.entry,
      relevance,
      popularity: null,
      maintenance: null,
      documentation: null,
      total: null,
      trust: assessTrust(null),
      metadataStatus: "unavailable",
      ...(metadataError ? { metadataError } : {}),
    };
  }

  const popularity = scorePopularity(metadata);
  const maintenance = scoreMaintenance(metadata.lastPushAt);
  // README availability is not collected yet. License is the only verified documentation-quality signal.
  const documentation = metadata.license ? 100 : 35;
  const total = maintenance === null
    ? null
    : Math.round((relevance * 0.4 + popularity * 0.25 + maintenance * 0.2 + documentation * 0.15) * 10) / 10;

  return {
    entry: match.entry,
    relevance,
    popularity,
    maintenance,
    documentation,
    total,
    trust: assessTrust(metadata),
    metadataStatus: "available",
    metadata,
  };
}
