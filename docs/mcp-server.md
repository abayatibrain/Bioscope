# MCP server

Source: [`mcp-server/`](../mcp-server/). The full per-tool reference lives in
[`mcp-server/README.md`](../mcp-server/README.md).

`bioscope-mcp` is a stdio MCP server. It launches via the `bioscope-mcp` bin
(`dist/mcp-server/server.js`) and is registered with Claude Code in two
places:

- [`.mcp.json`](../.mcp.json) (repo-root convention picked up by Claude Code)
- [`.claude/settings.json`](../.claude/settings.json) → `mcpServers.bioscope`

## Tool catalog

| Tool | Input | Output |
|---|---|---|
| `lookup_uniprot` | `{ accession }` | UniProt entry JSON |
| `search_uniprot` | `{ query, limit }` | `{ entries[], total }` |
| `get_gene_info` | `{ symbol, species? }` | NCBI Gene `ESummaryRecord[]` |
| `search_pubmed` | `{ query, since_year?, retmax? }` | `PubmedArticle[]` |
| `get_paper_abstract` | `{ pmid }` | `{ pmid, abstract }` |
| `find_pathways` | `{ gene_symbol, species?, taxonomy_id? }` | `{ gene_symbol, accession, species, pathways[] }` |
| `get_ensembl_gene` | `{ symbol, species? }` | Ensembl lookup JSON |

## Caching

Every tool wraps its work in a `memo(namespace, key, …)` helper that writes to
`data/cache/<namespace>/<sha2-prefix>/<sha256>.json` with a uniform **24h
TTL**. Override the root via `BIOSCOPE_MCP_CACHE_DIR`.

## Error model

Tools throw typed errors (`HttpError`, `RateLimitError`, `ParseError`)
which propagate as MCP tool errors. Hooks log them; agents see them.

## Manual smoke test

```bash
npm run build
(echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"smoke","version":"0"}}}'; \
 echo '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'; sleep 0.3) \
 | node dist/mcp-server/server.js
```

## Live integration test

```bash
npm run test:slow    # hits each upstream API once
```
