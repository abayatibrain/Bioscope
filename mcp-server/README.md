# bioscope MCP server

A stdio Model Context Protocol server that exposes cell biology APIs
(UniProt, NCBI E-utilities, Ensembl REST, Reactome) as typed tools.

Built with `@modelcontextprotocol/sdk`. Registered with Claude Code via the
project-root [`.mcp.json`](../.mcp.json) and
[`.claude/settings.json`](../.claude/settings.json).

## Running

```bash
# from repo root
npm run build
npm run mcp
```

## Caching

Every tool memoizes its response on disk under `data/cache/<namespace>/`
keyed by SHA-256 of the request signature. TTL is **24 hours**.

Override the directory via `BIOSCOPE_MCP_CACHE_DIR=...`.

## Tools

### `lookup_uniprot(accession)`
Fetch a single UniProt entry.

| Field | Type | Notes |
|---|---|---|
| `accession` | string | UniProt accession, e.g. `P04637` |

Returns normalized JSON: `{ accession, id, proteinName, geneNames[], organism, sequence, features[], crossRefs[] }`.

### `search_uniprot(query, limit?)`
Search UniProtKB.

| Field | Type | Notes |
|---|---|---|
| `query` | string | UniProt query syntax |
| `limit` | integer (1-50, default 25) | max entries |

Returns `{ entries[], total }`.

### `get_gene_info(symbol, species?)`
NCBI Gene lookup by symbol.

| Field | Type | Notes |
|---|---|---|
| `symbol` | string | HGNC gene symbol |
| `species` | string \| number | Taxonomy id or species name (default `9606` = human). Aliases accepted: `human`, `mouse`, `rat`, `zebrafish`, `yeast` |

Returns an array of NCBI esummary records.

### `search_pubmed(query, since_year?, retmax?)`
Search PubMed and return ranked summaries.

| Field | Type | Notes |
|---|---|---|
| `query` | string | free-text query (MeSH-aware) |
| `since_year` | integer (1900-3000, optional) | restricts to publications from that year onward |
| `retmax` | integer (1-100, default 20) | max records |

Returns `[{ pmid, title, authors, journal, year, abstract }]` (abstract is blank — use `get_paper_abstract`).

### `get_paper_abstract(pmid)`
Fetch the full abstract for a PubMed article.

| Field | Type | Notes |
|---|---|---|
| `pmid` | string | numeric PMID |

Returns `{ pmid, abstract }`.

### `find_pathways(gene_symbol, species?, taxonomy_id?)`
Resolve a gene symbol to UniProt then list Reactome pathways.

| Field | Type | Notes |
|---|---|---|
| `gene_symbol` | string | HGNC symbol |
| `species` | string (default `Homo sapiens`) | Reactome species filter |
| `taxonomy_id` | integer (default `9606`) | for UniProt symbol resolution |

Returns `{ gene_symbol, accession, species, pathways[] }`. If no reviewed UniProt entry exists, `accession` is `null` and `pathways` is empty.

### `get_ensembl_gene(symbol, species?)`
Ensembl gene lookup by symbol.

| Field | Type | Notes |
|---|---|---|
| `symbol` | string | HGNC symbol |
| `species` | string (default `human`) | Ensembl species name |

Returns `{ id, display_name, biotype, species, description, seq_region_name, start, end, strand }`.

## Integration tests

A test suite that hits each upstream API once (and asserts on the response
shape) lives in [`tests/integration.test.ts`](tests/integration.test.ts). It is
skipped by default to keep `npm test` fast and offline-safe. To run it:

```bash
npm run test:slow
```

## Manual smoke test

```bash
npm run build
(echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"smoke","version":"0"}}}'; \
 echo '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'; sleep 0.3) \
 | node dist/mcp-server/server.js
```

You should see all seven tools enumerated in the second response.
