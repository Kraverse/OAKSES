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
- Analyze developer tasks with Groq when configured, with deterministic offline fallback.\n- Print machine-readable JSON with `--json`.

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
\n## Ranking model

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
- [ ] Safe Claude Code configuration generator and installer
- [ ] MCP server interface
- [ ] Benchmark, documentation, and npm release

## Contributing

Contributions and thoughtful suggestions are welcome.

## License

MIT. See [LICENSE](LICENSE).
