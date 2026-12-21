import { z } from "zod/v3";
import { runEvaluation } from "../commands/evaluate.js";
import { runInfo } from "../commands/info.js";
import { runSearch } from "../commands/search.js";

export const recommendToolsInput = { task: z.string().trim().min(1).max(2000).describe("Describe the developer task and desired outcome.") };
export const searchRegistryInput = { query: z.string().trim().min(1).max(200).describe("Search terms for MCP servers and AI skills.") };
export const getEntryInput = { id: z.string().trim().min(1).max(100).describe("Exact OAKSES registry entry ID.") };

export async function recommendTools(task: string) {
  return runEvaluation(task);
}

export function searchRegistry(query: string) {
  return runSearch(query);
}

export function getRegistryEntry(id: string) {
  return runInfo(id);
}
