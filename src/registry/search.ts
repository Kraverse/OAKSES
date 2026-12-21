import { registryEntries } from "./entries.js";
import type { RegistryEntry, RegistryMatch } from "./types.js";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "build", "create", "for", "i", "in", "me",
  "my", "of", "the", "to", "use", "want", "with",
]);

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9.+#-]+/g, " ")
    .split(/\s+/)
    .map((term) => term.trim())
    .filter((term) => term.length > 1 && !STOP_WORDS.has(term));
}

export function searchRegistry(query: string, entries: RegistryEntry[] = registryEntries): RegistryMatch[] {
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return [];

  const matches: RegistryMatch[] = [];

  for (const entry of entries) {
    const name = tokenize(entry.name);
    const description = tokenize(entry.description);
    const categories = tokenize(entry.categories.join(" "));
    const tags = entry.tags.flatMap(tokenize);
    const matchedTerms: string[] = [];
    let score = 0;

    for (const term of terms) {
      if (name.includes(term)) {
        score += 5;
        matchedTerms.push(term);
      } else if (tags.includes(term)) {
        score += 4;
        matchedTerms.push(term);
      } else if (categories.includes(term)) {
        score += 3;
        matchedTerms.push(term);
      } else if (description.includes(term)) {
        score += 1;
        matchedTerms.push(term);
      }
    }

    if (score > 0) matches.push({ entry, score, matchedTerms });
  }

  return matches.sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name));
}

export function getRegistryEntry(id: string): RegistryEntry | undefined {
  return registryEntries.find((entry) => entry.id === id);
}
