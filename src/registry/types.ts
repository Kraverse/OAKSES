export type RegistryKind = "mcp-server" | "skill";

export interface RegistryEntry {
  id: string;
  name: string;
  kind: RegistryKind;
  description: string;
  repository: string;
  homepage: string;
  categories: string[];
  tags: string[];
  source: "curated";
}

export interface RegistryMatch {
  entry: RegistryEntry;
  score: number;
  matchedTerms: string[];
}
