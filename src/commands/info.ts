import { getRegistryEntry } from "../registry/search.js";

export function runInfo(id: string) {
  const normalizedId = id.trim();
  if (!normalizedId) throw new Error("Registry entry ID cannot be empty.");

  const entry = getRegistryEntry(normalizedId);
  if (!entry) throw new Error(`No registry entry found for "${normalizedId}".`);

  return entry;
}
