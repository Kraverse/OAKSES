#!/usr/bin/env node

import { Command } from "commander";
import { runInfo } from "./commands/info.js";
import { runEvaluation } from "./commands/evaluate.js";
import { runMetadata } from "./commands/metadata.js";
import { runRecommendation } from "./commands/recommend.js";
import { runSearch } from "./commands/search.js";

const program = new Command();

program
  .name("oakses")
  .description("Discover and evaluate MCP servers and AI skills for developer tasks.")
  .version("0.1.0");

program
  .command("recommend")
  .description("Recommend tools for a developer task.")
  .argument("<task>", "Describe what you want to build")
  .option("--json", "Print machine-readable JSON")
  .action((task: string, options: { json?: boolean }) => {
    const result = runRecommendation(task);

    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.log("\nOAKSES — Recommendations");
    console.log("========================");
    console.log(`Task: ${result.task}\n`);

    if (result.recommendations.length === 0) {
      console.log("No registry matches found. Try a more specific task or search term.");
      return;
    }

    console.log(`Analysis provider: ${result.analysisProvider}`);\n      console.log(`Categories: ${result.analysis.categories.join(", ") || "None"}`);\n      console.log(`Keywords: ${result.analysis.keywords.join(", ")}\\n`);\n\n      for (const [index, item] of result.recommendations.entries()) {
      console.log(`${index + 1}. ${item.name} [${item.kind}]`);
      console.log(`   ${item.description}`);
      console.log(`   Matched: ${item.matchedTerms.join(", ")}`);
      console.log(`   Repository: ${item.repository}\n`);
    }
  });

program
  .command("search")
  .description("Search the local MCP server and skill registry.")
  .argument("<query>", "Keywords to search for")
  .option("--json", "Print machine-readable JSON")
  .action((query: string, options: { json?: boolean }) => {
    const result = runSearch(query);

    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.log(`\nRegistry search: ${result.query}\n`);
    if (result.results.length === 0) {
      console.log("No matches found.");
      return;
    }

    for (const match of result.results) {
      console.log(`- ${match.entry.name} [${match.entry.kind}] — score ${match.score}`);
      console.log(`  ${match.entry.repository}`);
    }
  });

program
  .command("info")
  .description("Show details for a registry entry.")
  .argument("<id>", "Registry entry ID")
  .option("--json", "Print machine-readable JSON")
  .action((id: string, options: { json?: boolean }) => {
    const result = runInfo(id);
    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.log(`\n${result.name}`);
    console.log("=".repeat(result.name.length));
    console.log(`Type: ${result.kind}`);
    console.log(`Description: ${result.description}`);
    console.log(`Categories: ${result.categories.join(", ")}`);
    console.log(`Repository: ${result.repository}`);
  });

program
  .command("metadata")
  .description("Fetch live GitHub metadata for a registry entry.")
  .argument("<id>", "Registry entry ID")
  .option("--json", "Print machine-readable JSON")
  .action(async (id: string, options: { json?: boolean }) => {
    try {
      const result = await runMetadata(id);
      if (options.json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }

      const data = result.github;
      console.log(`\n${result.entry.name} — GitHub metadata`);
      console.log("=".repeat(result.entry.name.length + 21));
      console.log(`Repository: ${data.fullName}`);
      console.log(`Stars: ${data.stars.toLocaleString()}`);
      console.log(`Forks: ${data.forks.toLocaleString()}`);
      console.log(`Open issues: ${data.openIssues.toLocaleString()}`);
      console.log(`Lifetime average stars/month: ${data.starsPerMonth}`);
      console.log(`Last push: ${data.lastPushAt}`);
      console.log(`License: ${data.license ?? "Unknown"}`);
      console.log(`Archived: ${data.archived ? "Yes" : "No"}`);
      console.log(`Checked: ${data.checkedAt}`);
    } catch (error) {
      console.error(error instanceof Error ? error.message : "Unable to fetch GitHub metadata.");
      process.exitCode = 1;
    }
  });

program
  .command("evaluate")
  .description("Rank task matches using live GitHub popularity, maintenance, and trust signals.")
  .argument("<task>", "Describe what you want to build")
  .option("--json", "Print machine-readable JSON")
  .action(async (task: string, options: { json?: boolean }) => {
    try {
      const result = await runEvaluation(task);
      if (options.json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }

      console.log("\\nOAKSES — Ranked recommendations");
      console.log("===============================");
      console.log(`Task: ${result.task}\\n`);
      if (result.recommendations.length === 0) {
        console.log(`Analysis provider: ${result.analysisProvider}`);\n        console.log("No registry matches found.");
        return;
      }

      for (const [index, item] of result.recommendations.entries()) {
        console.log(`${index + 1}. ${item.entry.name} — ${item.total === null ? "Score unavailable" : item.total + "/100"}`);
        console.log(`   Relevance: ${item.relevance} | Popularity: ${item.popularity ?? "Unknown"} | Maintenance: ${item.maintenance ?? "Unknown"} | Docs/license: ${item.documentation ?? "Unknown"}`);
        console.log(`   Trust: ${item.trust.status}; ${item.trust.warnings.join("; ")}`);
        if (item.metadataError) console.log(`   Metadata: ${item.metadataError}`);
        console.log(`   Repository: ${item.entry.repository}\\n`);
      }
    } catch (error) {
      console.error(error instanceof Error ? error.message : "Unable to evaluate recommendations.");
      process.exitCode = 1;
    }
  });

program.parse();
