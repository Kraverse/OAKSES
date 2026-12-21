import { searchRegistry } from "../registry/search.js";

export function runSearch(query: string) {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) throw new Error("Search query cannot be empty.");

  return {
    query: normalizedQuery,
    results: searchRegistry(normalizedQuery),
  };
}
