# bioscope

> A cell-biology research assistant CLI that ships its own MCP server, slash commands, sub-agents, hooks, an Agent SDK headless analyzer, and a PR-review GitHub Action — every Claude Code surface, in one repo, wrapped around four free bioinformatics APIs (UniProt, NCBI E-utilities, Ensembl REST, Reactome).

```text
$ bioscope analyze examples/gene-lists/sample.txt --out report.md
bioscope analyze: 3 genes from examples/gene-lists/sample.txt
  [1/3] TP53
  [2/3] BRCA1
  [3/3] MYC
bioscope analyze: wrote report.md

$ head -20 report.md
# bioscope gene analysis report

_3 genes analyzed via bioscope MCP tools (get_gene_info → find_pathways → search_pubmed)._
_Generated: 2026-05-19T04:15:02.318Z_

---

## TP53

### Identity
- **Official name:** tumor protein p53
- **Aliases:** P53, LFS1, BMFS5, TRP53
- **UniProt accession:** P04637
- **NCBI summary:** Encodes a tumor suppressor whose protein responds to diverse cellular stresses…

### Pathways (Reactome)
- **R-HSA-69541** — Stabilization of p53
- **R-HSA-3700989** — Transcriptional regulation by TP53
…
```

---

## Architecture

```mermaid
graph TD
  subgraph cc["Claude Code (user terminal)"]
    SC["Slash commands<br/>.claude/commands/"]
    AG["Sub-agents<br/>.claude/agents/"]
    HK["Hooks<br/>.claude/hooks/"]
  end

  subgraph repo["bioscope repo"]
    MCP["MCP server<br/>mcp-server/"]
    CLIENTS["API clients<br/>src/clients/"]
    LIB["Infra lib<br/>src/lib/<br/>(http · cache · retry · rate-limit)"]
    APP["Agent SDK CLI<br/>apps/bioscope/"]
  end

  subgraph upstream["Public APIs"]
    UP["UniProt"]
    NC["NCBI E-utilities"]
    EN["Ensembl REST"]
    RE["Reactome"]
  end

  subgraph ci["CI"]
    GH[".github/workflows/<br/>bioscope-review.yml"]
  end

  SC -->|"mcp__bioscope__*"| MCP
  AG -->|"mcp__bioscope__*"| MCP
  HK -->|guards Edit/Write| SC
  APP -->|"spawns stdio"| MCP
  MCP --> CLIENTS
  CLIENTS --> LIB
  LIB --> UP
  LIB --> NC
  LIB --> EN
  LIB --> RE
  GH -->|"claude -p"| MCP
```

**Layering rule (enforced by code review):** `clients/` never imports from `cli/` or `mcp-server/`; `lib/` never imports from `clients/`. See [docs/architecture.md](docs/architecture.md).

---

## Claude Code integration (the six surfaces)

| Surface                | Files                                                                             | What it does                                                                                                                                                                                                                                                                                                                                         |
| ---------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **MCP server**         | [mcp-server/](mcp-server/) + [.mcp.json](.mcp.json)                               | Stdio MCP server exposing 7 tools: `lookup_uniprot`, `search_uniprot`, `get_gene_info`, `search_pubmed`, `get_paper_abstract`, `find_pathways`, `get_ensembl_gene`. 24h disk cache at `data/cache/`. Full per-tool schemas in [mcp-server/README.md](mcp-server/README.md).                                                                          |
| **Slash commands**     | [.claude/commands/](.claude/commands/)                                            | `/explain-gene`, `/pathways-for`, `/lit-review`, `/summarize-pmid`. Each declares `allowed-tools` to the minimum it needs.                                                                                                                                                                                                                           |
| **Sub-agents**         | [.claude/agents/](.claude/agents/)                                                | `literature-reviewer` (read-only synthesizer, PubMed + Read/Grep/Glob), `pathway-analyst` (mechanistic reasoner over Reactome/UniProt/PubMed chains).                                                                                                                                                                                                |
| **Hooks**              | [.claude/hooks/](.claude/hooks/) + [.claude/settings.json](.claude/settings.json) | Two `.sh` hooks: [block-protected-paths.sh](.claude/hooks/block-protected-paths.sh) (PreToolUse — refuses Edit/Write under `data/cache/` or to `.env*`), [prettier-on-write.sh](.claude/hooks/prettier-on-write.sh) (PostToolUse — formats edited `.ts/.tsx/.md`). Plus two `.mjs` hooks scoped to `mcp__bioscope__.*` for input validation + audit. |
| **Agent SDK headless** | [apps/bioscope/src/](apps/bioscope/src/)                                          | `bioscope analyze <genes.txt>` reads a gene-symbol list, registers the bioscope MCP server programmatically, and runs the `/explain-gene` tool chain per gene. Outputs one combined markdown report.                                                                                                                                                 |
| **GitHub Action**      | [.github/workflows/bioscope-review.yml](.github/workflows/bioscope-review.yml)    | Triggers on PRs touching `examples/gene-lists/*.txt`. Runs `claude -p` against each changed gene list and posts the analysis as a PR comment via `gh pr comment`. Requires repo secret `ANTHROPIC_API_KEY`.                                                                                                                                          |

---

## Quickstart

```bash
git clone <this-repo> bioscope && cd bioscope
cp .env.example .env       # add NCBI_API_KEY (optional) + BIOSCOPE_CONTACT_EMAIL
npm install
npm run build

# Direct CLI (no Claude)
npx bioscope protein P04637
npx bioscope gene BRCA1
npx bioscope pathway P04637

# Headless Agent SDK (needs ANTHROPIC_API_KEY)
npx bioscope analyze examples/gene-lists/sample.txt --out report.md

# Standalone MCP server (Claude Code auto-registers via .mcp.json)
npm run mcp

# Inside Claude Code
/explain-gene TP53
/pathways-for BRCA1
/lit-review "cellular senescence"
/summarize-pmid 38901234
```

---

## Testing

```bash
npm test           # 23 unit tests (offline, mocked fetch)
npm run test:slow  # +7 live tests, one per MCP tool against real upstream APIs
npm run typecheck
npm run lint
```

Unit tests redirect the disk cache to a tmpdir via [tests/setup.ts](tests/setup.ts) so stubbed-fetch responses can't poison `./.bioscope/cache`. The live test suite is gated on `RUN_SLOW=1`.

---

## Build it yourself

Below are the verbatim prompts used to drive this build, phase by phase. Each was given to Claude Code in a fresh session (`/clear` between phases). Steps that needed `>` (block-quote) framing are reproduced as the build spec used them.

<details>
<summary><b>Phase 1 — Layout</b></summary>

> I'm building bioscope, a cell biology research assistant CLI. It wraps four free bio APIs (UniProt, NCBI E-utilities, Ensembl REST, Reactome) via a custom MCP server in TypeScript. The repo must demonstrate Claude Code integration at every layer: custom slash commands, two sub-agents (literature-reviewer, pathway-analyst), pre/post tool-use hooks, an Agent SDK headless app, and a GitHub Action that runs `claude -p` on PRs. Propose the full directory layout, list every file with a one-line purpose, and order them bottom-up by dependency. Don't write anything yet.

</details>

<details>
<summary><b>Phase 2 — MCP server</b></summary>

> Build a custom MCP server in `mcp-server/` using `@modelcontextprotocol/sdk` (TypeScript, stdio transport). Expose these tools: `lookup_uniprot(accession)`, `search_uniprot(query)`, `get_gene_info(symbol, species)` (NCBI), `search_pubmed(query, since_year)`, `get_paper_abstract(pmid)`, `find_pathways(gene_symbol)` (Reactome), `get_ensembl_gene(symbol)`. Each tool: well-typed input schema, real fetch against the public API, normalized JSON output, on-disk cache in `data/cache/` keyed by request hash with a 24h TTL. Add a `.mcp.json` at the repo root that registers this server. Write integration tests that hit each API once (mark them slow). Document the tool schemas in `mcp-server/README.md`.

</details>

<details>
<summary><b>Phase 3 — Slash commands</b></summary>

> Create four custom slash commands under `.claude/commands/`, each a markdown file with YAML frontmatter declaring `allowed-tools` and `description`. Use `$ARGUMENTS` for user input. Commands: `/explain-gene <symbol>` (chains get_gene_info → find_pathways → search_pubmed; outputs a markdown brief), `/pathways-for <gene>` (find_pathways with formatted output), `/lit-review <query>` (search_pubmed + get_paper_abstract for top 5 results), `/summarize-pmid <pmid>` (fetch abstract and produce a 3-bullet summary). Restrict each command's tools to the minimum it needs.

</details>

<details>
<summary><b>Phase 4 — Sub-agents</b></summary>

> Create two sub-agents under `.claude/agents/`, each a markdown file with frontmatter (`name`, `description`, `tools`) and a system prompt body. `literature-reviewer`: read-only access (Read, Grep, Glob, plus search_pubmed and get_paper_abstract MCP tools), prompt focuses on neutral synthesis with explicit citations. `pathway-analyst`: read-only + the Reactome/UniProt MCP tools, prompt focuses on mechanistic reasoning across pathway → protein → publication chains.

</details>

<details>
<summary><b>Phase 5 — Hooks</b></summary>

> Add two hooks to `.claude/settings.json`. A `PostToolUse` hook matching `Edit|Write` for files matching `**/*.{ts,tsx,md}` that runs `npx prettier --write` on the edited file path (read the file path from the tool input JSON on stdin). A `PreToolUse` hook matching `Edit|Write` that blocks any path under `data/cache/` or matching `.env*` — exit 2 with a clear stderr message. Write each hook as a shell script in `.claude/hooks/` so the settings.json just references the script paths.

</details>

<details>
<summary><b>Phase 6 — Agent SDK headless app</b></summary>

> Build a standalone CLI in `apps/bioscope/` using `@anthropic-ai/claude-agent-sdk` (TypeScript). Entry point: `bioscope analyze <genes.txt>`. Behavior: read newline-separated gene symbols, for each one call the same logic as the `/explain-gene` slash command, then emit a single combined markdown report to stdout (or `--out report.md`). Use the same MCP server we built — register it programmatically via the SDK. Add a `bin` entry in package.json so `npx bioscope` works.

</details>

<details>
<summary><b>Phase 7 — GitHub Action</b></summary>

> Add `.github/workflows/bioscope-review.yml`. Trigger: pull_request when files matching `examples/gene-lists/*.txt` change. Steps: checkout, setup Node 20, `npm ci`, install Claude Code globally, then run `claude -p` in headless mode with a prompt that asks it to analyze the changed gene list using the `/explain-gene` command logic and post the result as a PR comment via `gh pr comment`. Use `ANTHROPIC_API_KEY` and `GITHUB_TOKEN` from secrets.

</details>

<details>
<summary><b>Phase 8 — This README</b></summary>

> Read the entire repo. Write a `README.md` that: (1) opens with a one-sentence pitch and an example command output, (2) has an architecture section with a Mermaid diagram showing how Claude Code, the MCP server, the bio APIs, the sub-agents, and the SDK app fit together, (3) has a "Claude Code integration" section that walks through each of the surfaces with a direct link to the actual file in the repo, (4) ends with a "build it yourself" section showing the exact prompts I used at each phase.

</details>

---

## Layout

```
bioscope/
├── .claude/
│   ├── settings.json              # permissions + 4 hooks + permissions allowlist
│   ├── commands/                  # 4 slash commands
│   ├── agents/                    # 2 sub-agents
│   └── hooks/                     # 2 .sh + 2 .mjs hook scripts
├── .mcp.json                      # registers mcp-server/ with Claude Code
├── mcp-server/                    # custom MCP server (7 tools, 24h disk cache)
│   ├── server.ts
│   ├── schemas.ts                 # Zod input schemas
│   ├── tools/{uniprot,ncbi,ensembl,reactome}.ts
│   ├── cache.ts                   # data/cache/, 24h TTL
│   ├── README.md                  # full tool schema docs
│   └── tests/                     # schemas + live integration (RUN_SLOW=1)
├── apps/
│   └── bioscope/src/              # Agent SDK headless CLI (bioscope analyze)
├── src/
│   ├── clients/{uniprot,ncbi,ensembl,reactome}.ts   # typed API clients
│   ├── lib/{http,cache,retry,rate-limit,logger,errors}.ts
│   ├── config/{env,constants}.ts
│   ├── types/                     # per-API typed entities
│   └── agent/                     # shared Agent SDK helpers
├── examples/gene-lists/sample.txt
├── tests/                         # unit + offline integration stubs
├── docs/                          # architecture, mcp-server, claude-integration
├── .github/workflows/
│   ├── bioscope-review.yml        # gene-list PR review
│   └── claude-review.yml          # general code-diff review
├── CLAUDE.md                      # project conventions for future Claude sessions
├── package.json
└── tsconfig.json
```

---

## License

MIT
