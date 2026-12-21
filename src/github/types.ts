export interface GitHubRepositoryMetadata {
  fullName: string;
  url: string;
  description: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  createdAt: string;
  updatedAt: string;
  lastPushAt: string;
  license: string | null;
  archived: boolean;
  starsPerMonth: number;
  checkedAt: string;
}
