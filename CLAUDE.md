# CLAUDE.md — guidance for Claude Code in this repo

## Project overview
bioscope is a TypeScript CLI + MCP server wrapping four free cell biology APIs.
The architecture is strictly layered (see `docs/architecture.md`). When adding
features, respect the layer boundaries: never reach from `clients/` into
`cli/`, never reach from `lib/` into `clients/`.

## Layers (bottom-up)
1. `src/config/`, `src/types/` — pure values + interfaces, no I/O
2. `src/lib/` — HTTP, cache, retry, rate-limit, logger, errors
3. `src/clients/` — typed wrappers around each upstream API
4. `mcp-server/` — MCP tool surface (uses clients only); ships as the `bioscope-mcp` bin
5. `src/agent/` — Agent SDK runtime (spawns `mcp-server` as a child process)
6. `src/cli/` — Commander-based CLI (uses clients + agent)

## Conventions
- **stdout is reserved for protocol** (MCP frames) and command output. All
  logs go to **stderr** via `src/lib/logger.ts`.
- **Zod schemas in `src/mcp/schemas.ts`** are the single source of truth for
  every tool input. CLI args and tests reuse them.
- **Cache everything** that's a GET — disk cache lives in `.bioscope/cache/`
  and is keyed by URL + sorted query params.
- **Rate limits** are per-host; new clients must call `configureBucket` at
  import time.

## Adding a new MCP tool
1. Add a Zod schema in `mcp-server/schemas.ts`.
2. Add a client method in `src/clients/<api>.ts` if needed.
3. Register the tool in `mcp-server/tools/<api>.ts`.
4. Add the tool name to the `BIOSCOPE_TOOLS` array in `src/agent/session.ts`.
5. Add the tool name to `permissions.allow` in `.claude/settings.json`.
6. Write a unit test for the schema in `mcp-server/tests/schemas.test.ts`.

## Hook contracts
- `.claude/hooks/pre-tool-use.mjs` — reads JSON payload on stdin, exits 2 to block.
- `.claude/hooks/post-tool-use.mjs` — appends an audit line, never blocks.

## Running things locally
```bash
npm run build && npm run mcp           # start MCP server on stdio
npm run build && npm run agent "..."   # run headless agent
npm run build && npm start protein P04637
```
