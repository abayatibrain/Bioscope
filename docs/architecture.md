# Architecture

```
        ┌─────────────────────────────────────────────────────┐
        │  Claude Code (slash commands, sub-agents, hooks)    │
        └────────────────────┬────────────────────────────────┘
                             │ stdio MCP
                             ▼
        ┌─────────────────────────────────────────────────────┐
        │  bioscope-mcp server (src/mcp/)                     │
        │   - 8 tools registered, Zod-validated input         │
        └────────────────────┬────────────────────────────────┘
                             ▼
        ┌─────────────────────────────────────────────────────┐
        │  API clients (src/clients/)                         │
        │   uniprot.ts  ncbi.ts  ensembl.ts  reactome.ts      │
        └────────────────────┬────────────────────────────────┘
                             ▼
        ┌─────────────────────────────────────────────────────┐
        │  lib/ — http → cache → rate-limit → retry → logger  │
        └────────────────────┬────────────────────────────────┘
                             ▼
                       upstream HTTPS
```

The CLI (`src/cli/`) sits parallel to the MCP server: it imports the same
clients directly and bypasses MCP entirely.

The Agent SDK headless app (`src/agent/headless.ts`) spawns the MCP server as
a subprocess, so it sees exactly the same tool surface Claude Code does.

## Request flow (cache hit)
1. `client.getEntry('P04637')` → `apiFetch(...)`
2. `apiFetch` computes URL + cache key, hits disk cache, returns
3. No network, no rate-limit consumption

## Request flow (cache miss)
1. Same as above, miss
2. `withRetry(async () => { await acquire(host); return fetch(...) })`
3. On 5xx/429 → exponential backoff (honors `Retry-After`)
4. Result written to disk cache with per-API TTL
