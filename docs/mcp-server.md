# MCP server

`bioscope-mcp` is a stdio MCP server. It launches via the `bioscope-mcp` bin
(`dist/mcp/server.js`) and is registered with Claude Code in
`.claude/settings.json` under `mcpServers.bioscope`.

## Tool catalog

| Tool | Input | Output |
|---|---|---|
| `uniprot_get` | `{ accession }` | UniProt entry JSON |
| `uniprot_search` | `{ query, limit }` | `{ entries[], total }` |
| `ncbi_pubmed_search` | `{ query, retmax }` | `PubmedArticle[]` |
| `ncbi_gene_lookup` | `{ symbol, taxonomyId }` | `ESummaryRecord[]` |
| `ensembl_lookup` | `{ species, symbol }` | `EnsemblLookup` |
| `ensembl_homology` | `{ symbol, sourceSpecies, targetSpecies? }` | `EnsemblHomology[]` |
| `reactome_pathways_for_protein` | `{ accession, species }` | `ReactomePathway[]` |
| `reactome_get_pathway` | `{ stableId }` | `{ pathway, participants }` |

## Input validation

All inputs are validated with Zod (`src/mcp/schemas.ts`). Schemas enforce:
- UniProt accessions match `^[A-Z0-9]{6,10}$`
- Reactome stable IDs match `^R-[A-Z]{3}-\d+$`
- PubMed `retmax` capped at 100 (also enforced by pre-tool-use hook)

## Error model

Tools throw typed errors (`HttpError`, `RateLimitError`, `ParseError`,
`BioscopeError`) which propagate as MCP tool errors with a `text` content
block containing the error message. Hooks log them; agents see them.

## Manual smoke test

```bash
npm run build
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/mcp/server.js
```
