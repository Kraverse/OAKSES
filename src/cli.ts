#!/usr/bin/env node

import { Command } from "commander";
import { runInfo } from "./commands/info.js";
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

    for (const [index, item] of result.recommendations.entries()) {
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

program.parse();
