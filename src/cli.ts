#!/usr/bin/env node

import { Command } from "commander";
import { runInfo } from "./commands/info.js";
import { runEvaluation } from "./commands/evaluate.js";
import { runInstall } from "./commands/install.js";
import { runMetadata } from "./commands/metadata.js";
import { runRecommendation } from "./commands/recommend.js";
import { runSearch } from "./commands/search.js";

const program = new Command();

program.name("oakses").description("Discover and evaluate MCP servers and AI skills for developer tasks.").version("0.1.0");

program.command("recommend").description("Recommend tools for a developer task.")
  .argument("<task>", "Describe what you want to build").option("--json", "Print machine-readable JSON")
  .action((task: string, options: { json?: boolean }) => {
    const result = runRecommendation(task);
    if (options.json) { console.log(JSON.stringify(result, null, 2)); return; }
    console.log("\nOAKSES — Recommendations\n========================");
    console.log(`Task: ${result.task}\nAnalysis provider: ${result.analysisProvider}`);
    console.log(`Categories: ${result.analysis.categories.join(", ") || "None"}`);
    console.log(`Keywords: ${result.analysis.keywords.join(", ")}\n`);
    if (!result.recommendations.length) { console.log("No registry matches found."); return; }
    for (const [index, item] of result.recommendations.entries()) {
      console.log(`${index + 1}. ${item.name} [${item.kind}]\n   ${item.description}\n   Matched: ${item.matchedTerms.join(", ")}\n   Repository: ${item.repository}\n`);
    }
  });

program.command("search").description("Search the local MCP server and skill registry.")
  .argument("<query>", "Keywords to search for").option("--json", "Print machine-readable JSON")
  .action((query: string, options: { json?: boolean }) => {
    const result = runSearch(query);
    if (options.json) { console.log(JSON.stringify(result, null, 2)); return; }
    console.log(`\nRegistry search: ${result.query}\n`);
    if (!result.results.length) { console.log("No matches found."); return; }
    for (const match of result.results) console.log(`- ${match.entry.name} [${match.entry.kind}] — score ${match.score}\n  ${match.entry.repository}`);
  });

program.command("info").description("Show details for a registry entry.")
  .argument("<id>", "Registry entry ID").option("--json", "Print machine-readable JSON")
  .action((id: string, options: { json?: boolean }) => {
    const result = runInfo(id);
    if (options.json) { console.log(JSON.stringify(result, null, 2)); return; }
    console.log(`\n${result.name}\n${"=".repeat(result.name.length)}\nType: ${result.kind}\nDescription: ${result.description}\nCategories: ${result.categories.join(", ")}\nRepository: ${result.repository}`);
  });

program.command("metadata").description("Fetch live GitHub metadata for a registry entry.")
  .argument("<id>", "Registry entry ID").option("--json", "Print machine-readable JSON")
  .action(async (id: string, options: { json?: boolean }) => {
    try {
      const result = await runMetadata(id);
      if (options.json) { console.log(JSON.stringify(result, null, 2)); return; }
      const data = result.github;
      console.log(`\n${result.entry.name} — GitHub metadata\nRepository: ${data.fullName}\nStars: ${data.stars.toLocaleString()}\nForks: ${data.forks.toLocaleString()}\nOpen issues: ${data.openIssues.toLocaleString()}\nLifetime average stars/month: ${data.starsPerMonth}\nLast push: ${data.lastPushAt}\nLicense: ${data.license ?? "Unknown"}\nArchived: ${data.archived ? "Yes" : "No"}\nChecked: ${data.checkedAt}`);
    } catch (error) { console.error(error instanceof Error ? error.message : "Unable to fetch GitHub metadata."); process.exitCode = 1; }
  });

program.command("evaluate").description("Rank task matches using live GitHub popularity, maintenance, and trust signals.")
  .argument("<task>", "Describe what you want to build").option("--json", "Print machine-readable JSON")
  .action(async (task: string, options: { json?: boolean }) => {
    try {
      const result = await runEvaluation(task);
      if (options.json) { console.log(JSON.stringify(result, null, 2)); return; }
      console.log(`\nOAKSES — Ranked recommendations\nTask: ${result.task}\nAnalysis provider: ${result.analysisProvider}\n`);
      if (!result.recommendations.length) { console.log("No registry matches found."); return; }
      for (const [index, item] of result.recommendations.entries()) {
        console.log(`${index + 1}. ${item.entry.name} — ${item.total === null ? "Score unavailable" : item.total + "/100"}\n   Relevance: ${item.relevance} | Popularity: ${item.popularity ?? "Unknown"} | Maintenance: ${item.maintenance ?? "Unknown"} | Docs/license: ${item.documentation ?? "Unknown"}\n   Trust: ${item.trust.status}; ${item.trust.warnings.join("; ")}${item.metadataError ? `\n   Metadata: ${item.metadataError}` : ""}\n   Repository: ${item.entry.repository}\n`);
      }
    } catch (error) { console.error(error instanceof Error ? error.message : "Unable to evaluate recommendations."); process.exitCode = 1; }
  });

program.command("install").description("Safely add a supported MCP server to Claude Code.")
  .argument("<id>", "Registry entry ID").option("--scope <scope>", "Claude Code config scope: project or user", "project")
  .option("--dry-run", "Preview the resulting config without writing").option("--yes", "Confirm installation without an interactive prompt")
  .action(async (id: string, options: { scope: string; dryRun?: boolean; yes?: boolean }) => {
    if (options.scope !== "project" && options.scope !== "user") { console.error('Scope must be "project" or "user".'); process.exitCode = 1; return; }
    try { await runInstall(id, { scope: options.scope, dryRun: options.dryRun, yes: options.yes }); }
    catch (error) { console.error(error instanceof Error ? error.message : "Unable to install MCP configuration."); process.exitCode = 1; }
  });

program.parse();
