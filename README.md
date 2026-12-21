# OAKSES

> Intelligent CLI and MCP server for discovering, evaluating, and recommending popular MCP servers and AI skills for developer tasks.

OAKSES helps developers find relevant, well-maintained tools for the work they want to do. It is designed to provide transparent recommendations backed by repository metadata and trust signals.

## Planned capabilities

- Discover MCP servers and AI skills.
- Analyse developer tasks and identify relevant categories.
- Evaluate relevance, popularity, maintenance, documentation, and trust signals.
- Recommend a short list with clear reasons.
- Generate safe Claude Code MCP configuration with preview and confirmation.
- Expose the recommendation engine through an MCP server.
- Support an offline keyword-based fallback.

## Development status

**Early development — CLI foundation.** The command-line entry point and initial tests are in place. Discovery, ranking, registry data, installation, and MCP integration are not implemented yet.

## Quick start

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/Kraverse/OAKSES.git
cd OAKSES
npm install
npm run dev -- recommend "Build a RAG chatbot with authentication"
```

Machine-readable output:

```bash
npm run dev -- recommend "Build a RAG chatbot" --json
```

At this stage, the command validates and displays the task. Recommendations will be added in upcoming development phases.

## Project structure

```text
src/
  cli.ts
  index.ts
  commands/
    recommend.ts
tests/
  recommend.test.ts
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev -- recommend "<task>"` | Run the CLI in development |
| `npm run build` | Compile TypeScript |
| `npm test` | Run automated tests |

## Roadmap

- [x] CLI foundation
- [x] TypeScript project setup
- [x] Initial recommendation command and tests
- [ ] Curated MCP server and AI skill registry
- [ ] GitHub metadata collection
- [ ] Relevance, popularity, maintenance, and trust scoring
- [ ] Groq task analysis and offline fallback
- [ ] Safe Claude Code configuration generator and installer
- [ ] MCP server interface
- [ ] Benchmark, documentation, and npm release

## Contributing

Contributions and thoughtful suggestions are welcome. Contribution guidelines will be added as the project matures.

## License

MIT. See [LICENSE](LICENSE).
