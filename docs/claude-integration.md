# Claude Code integration

Every layer of bioscope is wired into Claude Code.

## 1. MCP server registration
`.claude/settings.json` → `mcpServers.bioscope` launches `node dist/mcp/server.js`
on stdio. The eight tools appear in Claude Code as `mcp__bioscope__<tool>`.

## 2. Slash commands
`.claude/commands/`:
- `/protein <accession-or-symbol>` — UniProt lookup
- `/gene <symbol>` — Ensembl + NCBI composite
- `/pathway <id-or-accession>` — delegates to **pathway-analyst**
- `/literature <query>` — delegates to **literature-reviewer**
- `/ortholog <symbol> [target-species]` — Ensembl homology

## 3. Sub-agents
`.claude/agents/`:
- **literature-reviewer** — PubMed-focused; output is a citation-dense markdown review
- **pathway-analyst** — Reactome-focused; resolves protein → accession → pathways → participants

Each sub-agent restricts its `tools:` frontmatter so it can only call the
bioscope MCP tools it actually needs.

## 4. Hooks
`.claude/hooks/`:
- `pre-tool-use.mjs` — blocks oversized PubMed pulls and empty queries; matcher: `mcp__bioscope__.*`
- `post-tool-use.mjs` — appends a JSONL audit line to `.bioscope/audit/tool-use.jsonl`

Hook payload contract: standard Claude Code hook JSON on stdin
(`tool_name`, `tool_input`, `tool_response`). Exit 2 from a PreToolUse to block.

## 5. Agent SDK headless app
`src/agent/headless.ts` — `bioscope-agent "<question>"` spawns the MCP server
as a subprocess via the Agent SDK and streams the assistant's text to stdout.

## 6. GitHub Action
`.github/workflows/claude-review.yml` runs on every PR:
1. Checks out, installs deps, builds
2. Installs `@anthropic-ai/claude-code` globally
3. Runs `claude -p "<reviewer prompt>… <diff>"` headlessly
4. Posts the result as a PR comment via `gh pr comment`

Requires repository secret: `ANTHROPIC_API_KEY`.
