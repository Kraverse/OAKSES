#!/usr/bin/env node

import { Command } from "commander";
import { runRecommendation } from "./commands/recommend.js";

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

    console.log("\nOAKSES — Developer Tool Discovery");
    console.log("=================================");
    console.log(`Task: ${result.task}\n`);
    console.log("Task analysis and registry matching are being developed.");
    console.log("No recommendations are available yet.\n");
  });

program.parse();
