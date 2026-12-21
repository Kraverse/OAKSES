# OAKSES

> Intelligent CLI and MCP server for discovering, evaluating, and recommending popular MCP servers and AI skills for developer tasks.

OAKSES helps developers find relevant tools for the work they want to do. Recommendations include the reason a registry entry matched the task.

## Current capabilities

- Search a local curated registry of MCP servers and AI skills.
- Recommend up to three relevant entries for a developer task.
- Inspect an entry by its stable registry ID.
- Print machine-readable JSON with `--json`.
- Run keyword-based discovery without an API key or network connection.

The initial registry is intentionally small. GitHub popularity, maintenance, documentation, and trust signals will be added in later phases. OAKSES does not claim that an entry is safe or actively maintained until those signals are checked.

## Quick start

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/Kraverse/OAKSES.git
cd OAKSES
npm install
npm run dev -- search "supabase database"
npm run dev -- recommend "Build an app with Supabase authentication"
npm run dev -- info supabase-mcp
```

Add `--json` to any command for machine-readable output:

```bash
npm run dev -- recommend "Build a RAG chatbot" --json
```

## Commands

| Command | Purpose |
| --- | --- |
| `oakses search "<query>"` | Search registry entries |
| `oakses recommend "<task>"` | Get up to three task matches |
| `oakses info "<id>"` | Inspect one registry entry |
| `oakses metadata "<id>"` | Fetch live GitHub repository metadata |
| Add `--json` | Print JSON output |

When developing locally, use `npm run dev --` before the command.

## Project structure

```text
src/
  cli.ts
  index.ts
  commands/
    info.ts
    metadata.ts
    recommend.ts
    search.ts
  github/
    repository.ts
    types.ts
  registry/
    entries.ts
    search.ts
    types.ts
tests/
  recommend.test.ts
```

## GitHub metadata\n\nThe `metadata` command fetches live public repository data from the GitHub REST API. It reports stars, forks, open issues, last push, license, archive status, and a lifetime-average stars/month estimate. This estimate is not recent growth and should not be treated as a popularity trend. Unavailable license metadata is shown as Unknown. Requests use the unauthenticated public API, so GitHub rate limits apply.\n\n## Discovery design

The seed registry is curated and stores repository links, categories, and search tags. Keyword matching is deterministic and works offline. Popularity and maintenance scores are deliberately not hardcoded; a later phase will retrieve repository metadata from GitHub.

## Development scripts

| Command | Purpose |
| --- | --- |
| `npm run dev -- <command>` | Run the CLI in development |
| `npm run build` | Compile TypeScript |
| `npm test` | Run automated tests |

## Roadmap

- [x] CLI foundation
- [x] Curated MCP server and AI skill registry
- [x] Offline keyword search and recommendation
- [x] Search and info commands
- [x] GitHub metadata collection (on-demand public API lookup)
- [ ] Relevance, popularity, maintenance, and trust scoring
- [ ] Groq task analysis and offline fallback
- [ ] Safe Claude Code configuration generator and installer
- [ ] MCP server interface
- [ ] Benchmark, documentation, and npm release

## Contributing

Contributions and thoughtful suggestions are welcome. Contribution guidelines will be added as the project matures.

## License

MIT. See [LICENSE](LICENSE).
