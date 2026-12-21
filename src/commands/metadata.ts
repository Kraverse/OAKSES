import { runInfo } from "./info.js";
import { fetchRepositoryMetadata } from "../github/repository.js";

export async function runMetadata(id: string) {
  const entry = runInfo(id);
  return {
    entry: { id: entry.id, name: entry.name, kind: entry.kind },
    github: await fetchRepositoryMetadata(entry.repository),
  };
}
