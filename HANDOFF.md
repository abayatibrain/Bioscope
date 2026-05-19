# Overnight handoff — bioscope phases 3-8

Wake-up summary of what got done, what didn't, and what only **you** can do.

## Phases completed (committed)

| Phase              | Commit    | What landed                                                                                                                                                                                                                                                                                                                                                        |
| ------------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 3 — Slash commands | `b35b02d` | `.claude/commands/{explain-gene,pathways-for,lit-review,summarize-pmid}.md`, deleted the old ad-hoc commands (protein/gene/pathway/literature/ortholog)                                                                                                                                                                                                            |
| 4 — Sub-agents     | `846d4f2` | Refined `.claude/agents/{literature-reviewer,pathway-analyst}.md` to spec (read-only, scoped tools, role-locked prompts); added `Grep`/`Glob`/`Task` to permissions allowlist                                                                                                                                                                                      |
| 5 — Hooks          | `3afa277` | `.claude/hooks/{block-protected-paths,prettier-on-write}.sh`, wired into settings.json; existing `.mjs` MCP-scoped hooks coexist on a different matcher. Block hook tested with 5 synthetic payloads (allowed / `data/cache/` / `.env` / `.env.local` / `envelope.ts` no-false-positive). Prettier hook reformatted `src/lib/errors.ts` end-to-end during the run. |
| 6 — Agent SDK app  | `2c70740` | `apps/bioscope/src/` with `analyze` subcommand + the existing direct-API subcommands moved over. `bin.bioscope` repointed to the new path. Added `examples/gene-lists/sample.txt`. Build passes, `--help` shows all 6 subcommands.                                                                                                                                 |
| 7 — GitHub Action  | `215f4a4` | `.github/workflows/bioscope-review.yml` triggered on `examples/gene-lists/*.txt` changes; uses git-diff to find changed files; runs `claude -p` per file; posts result via `gh pr comment --body-file`.                                                                                                                                                            |
| 8 — README         | `c0e6f88` | Full rewrite: pitch + example output, Mermaid diagram, integration table with direct file links, collapsed "build it yourself" blocks with the verbatim Phase 1–8 prompts.                                                                                                                                                                                         |

**Repo state:** typecheck clean, 23 unit tests pass, 7 live integration tests pass when `RUN_SLOW=1` set. 9 commits on `main`, working tree clean.

## What I couldn't verify (needs your hands)

### From Phase 3 (slash commands)

The four commands are valid markdown with correct frontmatter, but only **your** Claude Code session can actually invoke them. Run each:

```text
/explain-gene TP53
/pathways-for BRCA1
/lit-review "cellular senescence"
/summarize-pmid 38901234
```

Watch for: each command calls only the tools it declared (`allowed-tools` frontmatter is honored), and the markdown output structure matches what the body specifies. If any chain hangs or returns the wrong shape, the prompt body is where to tweak.

### From Phase 4 (sub-agents)

Run `/agents` — confirm `literature-reviewer` and `pathway-analyst` are listed with the descriptions from their frontmatter. Then trigger one:

```text
Use the literature-reviewer agent to summarize what's known about p53 and ferroptosis since 2023.
```

Watch for: the parent session uses the `Task` tool (now allowlisted) to delegate, the sub-agent runs in isolation, only calls its frontmatter-declared tools, and returns a citation-dense markdown block. If it tries to call a tool not in its list, the tools array is what to edit.

### From Phase 5 (hooks)

- **Verify prettier fires.** Make any trivial edit to a `.ts` file inside Claude Code. The PostToolUse hook should run `npx prettier --write` (visible in stderr / tool output).
- **Verify block fires.** Ask Claude to "edit `.env` and add a key". Expect exit 2 with the `block-protected-paths:` stderr line. Same for any path under `data/cache/`.

### From Phase 6 (Agent SDK app)

**End-to-end run needs `ANTHROPIC_API_KEY`.** I built and typechecked it, but never ran it for real (no API key in this session). After waking up:

```bash
export ANTHROPIC_API_KEY=sk-ant-…
npm run build
npx bioscope analyze examples/gene-lists/sample.txt --out report.md
```

Sanity check: report has one `## TP53`, `## BRCA1`, `## MYC` section with identity + pathways + literature blocks. If the Agent SDK errors on `mcpServers` config shape, that's the most likely failure mode — the field structure may have changed in a recent SDK release; check `node_modules/@anthropic-ai/claude-agent-sdk` types.

### From Phase 7 (GitHub Action)

- I committed locally but **did not push** (no remote set, and pushing wasn't authorized for autopilot).
- After waking up: `git remote add origin <url>`, `git push -u origin main`, then **add `ANTHROPIC_API_KEY` to repo secrets** (Settings → Secrets and variables → Actions).
- To exercise the workflow: edit `examples/gene-lists/sample.txt`, open a PR, watch the Action fire and post a comment.
- I did **not** verify the `claude -p ... --output-format text` flag against the current Claude Code CLI. If it errors, drop `--output-format` (default text is fine) or check `claude --help`.

### Phase 9 (clean-room walkthrough)

Entirely yours — needs a fresh terminal, your remote URL, your recruiter eye. The checklist from the spec:

- [ ] `git clone <url> bioscope-test && cd bioscope-test && npm install && claude`
- [ ] `/explain-gene TP53`
- [ ] `/pathways-for BRCA1`
- [ ] `/lit-review "cellular senescence"`
- [ ] `/summarize-pmid 38901234`
- [ ] `Use the literature-reviewer agent on ...`
- [ ] `Use the pathway-analyst agent on TP53`
- [ ] Try to edit `.env` → confirm block
- [ ] Try to edit a file under `data/cache/` → confirm block
- [ ] `/mcp` → confirm bioscope shows 7 tools, status connected
- [ ] `npx bioscope analyze examples/gene-lists/sample.txt --out report.md`
- [ ] Open a draft PR modifying `examples/gene-lists/sample.txt` → watch the Action

Anything that breaks → fix in the real repo, commit, push.

## Known things to fix when you're awake

1. **`claude-review.yml` is still in the tree** from the original Phase 1 scaffold. It runs `claude -p` on every PR's full diff. Decide whether to keep both workflows or delete `claude-review.yml` so only `bioscope-review.yml` runs.

2. **The `analyze` subcommand assumes `./dist/mcp-server/server.js`** as the MCP server path. If you `npm link` and run `bioscope` from a different directory, this relative path breaks. Consider resolving it relative to the bin via `import.meta.url` if you want global install to work.

3. **`apps/bioscope/src/commands/literature.ts`** still imports `LITERATURE_REVIEWER_PROMPT` from `../../../../src/agent/prompts.js` — that's a `../` chain four deep. If you want to clean this up, add a tsconfig path alias (`@/clients/*` → `src/clients/*`) and migrate.

4. **`tests/integration/{mcp-roundtrip,cli}.test.ts`** are still `describe.skip` stubs from Phase 1. Either flesh them out or delete them; they currently serve as TODO markers.

## How to read the commits

```bash
git log --oneline    # 9 commits, one per phase + the bug fixes
git show <sha>       # full diff for any phase
```

Each commit message explains the _why_, not just the _what_. The Phase 6 commit explicitly flags that end-to-end Agent SDK execution wasn't exercised.

## If something is wrong with this work

`git reset --hard 974cdfe` rewinds to before any of Phase 3–8 (the MCP server commit). Each phase is its own commit, so you can also revert one phase at a time:

```bash
git revert c0e6f88   # undo Phase 8 only
git revert 215f4a4   # undo Phase 7 only
# etc.
```

— Claude, 2026-05-19
