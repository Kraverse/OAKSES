import type { GitHubRepositoryMetadata } from "./types.js";

interface GitHubApiRepository {
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  license: { spdx_id?: string | null } | null;
  archived: boolean;
}

export function parseGitHubRepositoryUrl(repositoryUrl: string): { owner: string; repo: string } {
  let url: URL;
  try {
    url = new URL(repositoryUrl);
  } catch {
    throw new Error("Invalid GitHub repository URL.");
  }

  if (url.hostname.toLowerCase() !== "github.com") {
    throw new Error("Only github.com repository URLs are supported.");
  }

  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length !== 2 || parts.some((part) => part === "." || part === "..")) {
    throw new Error("Expected a GitHub repository URL in the form https://github.com/owner/repo.");
  }

  return { owner: parts[0]!, repo: parts[1]!.replace(/\.git$/i, "") };
}

export function calculateStarsPerMonth(stars: number, createdAt: string, now = new Date()): number {
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return 0;
  const months = Math.max(1, (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24 * 30.4375));
  return Math.round((stars / months) * 10) / 10;
}

export async function fetchRepositoryMetadata(
  repositoryUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GitHubRepositoryMetadata> {
  const { owner, repo } = parseGitHubRepositoryUrl(repositoryUrl);
  const response = await fetchImpl(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "OAKSES-CLI",
      },
    },
  );

  if (response.status === 404) throw new Error("GitHub repository not found.");
  if (response.status === 403 || response.status === 429) {
    throw new Error("GitHub API rate limit or access restriction reached. Try again later.");
  }
  if (!response.ok) throw new Error(`GitHub API request failed with status ${response.status}.`);

  const data = (await response.json()) as GitHubApiRepository;
  if (
    typeof data.full_name !== "string" ||
    typeof data.stargazers_count !== "number" ||
    typeof data.forks_count !== "number" ||
    typeof data.created_at !== "string"
  ) {
    throw new Error("GitHub returned an unexpected repository response.");
  }

  return {
    fullName: data.full_name,
    url: data.html_url,
    description: data.description,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    lastPushAt: data.pushed_at,
    license: data.license?.spdx_id ?? null,
    archived: data.archived,
    starsPerMonth: calculateStarsPerMonth(data.stargazers_count, data.created_at),
    checkedAt: new Date().toISOString(),
  };
}
