# bioscope

A cell biology research assistant CLI that wraps four free bioinformatics APIs
(**UniProt**, **NCBI E-utilities**, **Ensembl REST**, **Reactome**) behind a
custom Model Context Protocol server, and ships first-class Claude Code
integration: custom slash commands, sub-agents, hooks, an Agent SDK headless
entry, and a GitHub Action that reviews PRs with `claude -p`.

## Install

```bash
npm install
npm run build
```

Optionally `npm link` to get global `bioscope` and `bioscope-mcp` binaries.

Copy `.env.example` to `.env` and fill in:

```
NCBI_API_KEY=...                      # optional but raises rate limit
BIOSCOPE_CONTACT_EMAIL=you@example.com
ANTHROPIC_API_KEY=sk-ant-...          # for headless agent + GitHub Action
```

## CLI

```bash
bioscope protein P04637                  # UniProt lookup
bioscope gene BRCA1                      # Ensembl + NCBI Gene composite
bioscope pathway R-HSA-69278             # Reactome pathway
bioscope pathway P04637                  # all Reactome pathways containing TP53
bioscope literature "tp53 ferroptosis"   # PubMed via literature-reviewer agent
bioscope ortholog TP53 --target mouse    # Ensembl orthologs
```

## MCP server

`bioscope-mcp` (sources in [`mcp-server/`](mcp-server/)) is a stdio MCP server
exposing seven tools:

| Tool | Purpose |
|---|---|
| `lookup_uniprot` | Fetch a UniProt entry by accession |
| `search_uniprot` | Search UniProtKB |
| `get_gene_info` | NCBI Gene lookup by symbol + species |
| `search_pubmed` | Search PubMed (optional `since_year`) |
| `get_paper_abstract` | Full abstract text by PMID |
| `find_pathways` | Reactome pathways for a gene symbol (via UniProt) |
| `get_ensembl_gene` | Ensembl gene lookup by symbol |

Registered for Claude Code via [`.mcp.json`](.mcp.json) and
[`.claude/settings.json`](.claude/settings.json). Per-tool schemas:
[`mcp-server/README.md`](mcp-server/README.md).

## Claude Code integration

- **Slash commands** in [`.claude/commands/`](.claude/commands/): `/protein`, `/gene`, `/pathway`, `/literature`, `/ortholog`
- **Sub-agents** in [`.claude/agents/`](.claude/agents/): `literature-reviewer`, `pathway-analyst`
- **Hooks** in [`.claude/hooks/`](.claude/hooks/): pre/post tool-use guardrails + audit log
- **Agent SDK headless app** at [`src/agent/headless.ts`](src/agent/headless.ts)
- **GitHub Action** at [`.github/workflows/claude-review.yml`](.github/workflows/claude-review.yml)

## Development

```bash
npm run dev        # tsc --watch
npm run typecheck
npm run test
npm run lint
```

## License

MIT
