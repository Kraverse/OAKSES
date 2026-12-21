# OAKSES

> Intelligent CLI and MCP server for discovering, evaluating, and recommending popular MCP servers and AI skills for developer tasks.

OAKSES helps developers find relevant tools for the work they want to do. It combines deterministic local discovery with live GitHub signals for ranked evaluation.

## Current capabilities

- Search a curated local registry of MCP servers and AI skills.
- Recommend relevant entries using offline keyword matching.
- Fetch public GitHub repository metadata on demand.
- Rank candidates using relevance, popularity, maintenance, and documentation/license signals.
- Flag archived or unlicensed repositories for manual review.
- Show unknown metadata honestly; no unverified repository is labelled safe.
- Analyze developer tasks with Groq when configured, with deterministic offline fallback.
- Print machine-readable JSON with `--json`.

## Quick start

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/Kraverse/OAKSES.git
cd OAKSES
npm install
npm run dev -- search "supabase database"
npm run dev -- recommend "Build an app with Supabase authentication"
npm run dev -- evaluate "Build an app with Supabase authentication"
```

Add `--json` to commands for machine-readable output:

```bash
npm run dev -- evaluate "Build a RAG chatbot" --json
```

## Commands

| Command | Purpose |
| --- | --- |
| `oakses search "<query>"` | Search local registry |
| `oakses recommend "<task>"` | Get keyword-based matches |
| `oakses evaluate "<task>"` | Rank matches using live GitHub signals |
| `oakses info "<id>"` | Inspect one registry entry |
| `oakses metadata "<id>"` | Fetch GitHub metadata |
| `oakses install "<id>" --dry-run` | Preview Claude Code config changes |
| `oakses-mcp` | Start the local MCP server |
| `oakses install "<id>" --dry-run` | Preview safe Claude Code config changes |
| `oakses-mcp` | Start the local MCP server |
| Add `--json` | Print JSON output |

During local development, prefix commands with `npm run dev --`.



## Task analysis

The `evaluate` command extracts a task summary, categories, keywords, and requirements before searching the registry. Set `GROQ_API_KEY` to enable Groq analysis. `GROQ_MODEL` optionally overrides the model (default: `llama-3.3-70b-versatile`). If the key is missing, the API is unavailable, or the response is invalid, OAKSES automatically uses its local keyword analyzer. The key is read from the environment and is never written to the registry or configuration files.

PowerShell example:

```powershell
$env:GROQ_API_KEY = "your-key"
$env:GROQ_MODEL = "llama-3.3-70b-versatile" # optional
npm run dev -- evaluate "Build a RAG chatbot with Supabase"
```

## Ranking model

| Signal | Weight | Method |
| --- | ---: | --- |
| Task relevance | 40% | Registry match score, normalized against the strongest match |
| Popularity | 25% | Log-scaled GitHub stars (80% of this component) and forks (20%) |
| Maintenance | 20% | Last-push recency bands: 30, 90, 180, 365, and 730 days |
| Documentation/license | 15% | Verified license presence; missing license is penalized |

Popularity is logarithmically scaled so very large repositories do not dominate. The existing stars/month field is a lifetime average, not recent growth, and is not used as a growth signal.

### Trust handling

- Archived repositories are flagged for review and sorted after active candidates.
- Missing recognized license is flagged for manual review.
- Unavailable GitHub metadata remains Unknown; it is not converted to zero.
- Security status is always shown as **Not scanned** in this phase. No custom scanner is implemented.
- A missing license is a warning, not proof of maliciousness or an automatic exclusion.

The documentation score currently uses license presence only. README quality and security-policy availability are not yet collected and are not guessed.

## Project structure

```text
src/
  cli.ts
  index.ts
  commands/
  github/
  ranking/
  registry/
tests/
```

## Development

```bash
npm run build
npm test
```

## Roadmap

- [x] CLI foundation
- [x] Curated MCP server and AI skill registry
- [x] Offline keyword discovery
- [x] GitHub metadata collection
- [x] Relevance, popularity, maintenance, and trust scoring
- [x] Groq task analysis and offline fallback
- [x] Safe Claude Code configuration generator and installer
- [x] MCP server interface
- [x] Discovery benchmark and CI/release workflows
- [ ] npm publication (requires npm trusted-publisher setup and release tag)

## Contributing

Contributions and thoughtful suggestions are welcome.

## License

MIT. See [LICENSE](LICENSE).


## Claude Code installation

Only registry entries with an explicit, maintained launch configuration can be installed. Skills and unsupported MCP servers are never guessed or installed.

Preview a project-level config change:

```bash
npm run dev -- install context7 --dry-run
```

Install after reviewing the preview (interactive confirmation):

```bash
npm run dev -- install context7
```

Use `--scope user` for the user-level config (`~/.claude.json`); project scope writes `.mcp.json` in the current directory. Existing settings and MCP servers are preserved. Name collisions and invalid JSON are refused. Existing files are backed up before an atomic replacement. `--yes` skips the interactive prompt and should be used only when the change is already reviewed.

Currently supported launch configurations: Context7 and Playwright MCP. Other entries require manual setup. OAKSES does not install packages, run repository code, collect credentials, or install skills.


## MCP server

OAKSES also runs as a local stdio MCP server for compatible clients such as Claude Code:

```bash
npm install -g oakses
oakses-mcp
```

For a client configuration without a global install, use package `oakses` and executable `oakses-mcp` (for example: `npx -y --package oakses oakses-mcp`). For local development, use `node dist/mcp.js` after `npm run build`.

Available MCP tools:

- `recommend_tools(task)` — analyze a task and return ranked recommendations.
- `search_registry(query)` — search the local curated registry.
- `get_registry_entry(id)` — retrieve one entry by exact ID.

The server uses stdio; do not print logs to stdout in MCP mode. Set `GROQ_API_KEY` in the MCP client's environment to enable Groq task analysis. Without it, local fallback is used. Recommendations are advisory: OAKSES does not install, authorize, or execute recommended third-party servers.


## Discovery benchmark

Run the offline curated benchmark:

```bash
npm run benchmark
```

It reports top-1 accuracy, recall@3, mean reciprocal rank (MRR), and average local lookup latency over the checked-in task set. It does not call Groq or GitHub. This is a small regression benchmark for the seed registry, not a claim of broad real-world accuracy. Add representative tasks and expected registry IDs when expanding the catalogue.

## CI and npm release

GitHub Actions runs tests, TypeScript build, and the offline benchmark on pushes and pull requests to `main` (Node.js 20 and 22). The npm workflow runs on version tags (`v*`) and publishes with provenance. Before tagging a release, configure npm trusted publishing for this GitHub repository/workflow and verify that the `oakses` package name is available. The package has not been published by this repository workflow yet.
