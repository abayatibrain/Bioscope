# API client coverage

| API | Base URL | Rate limit | Notes |
|---|---|---|---|
| UniProt | `https://rest.uniprot.org` | ~10 req/s (be polite) | JSON via `Accept: application/json` |
| NCBI E-utilities | `https://eutils.ncbi.nlm.nih.gov/entrez/eutils` | 3 req/s anon, 10 req/s with `api_key` | Always send `tool` + `email` per ToU |
| Ensembl REST | `https://rest.ensembl.org` | 15 req/s (server enforces 429) | Set `Accept: application/json` |
| Reactome | `https://reactome.org/ContentService` | ~10 req/s | Stable IDs prefixed `R-HSA-`, `R-MMU-`, etc. |

## Methods implemented (scaffold)

### UniProt (`src/clients/uniprot.ts`)
- `getEntry(accession)` → `UniProtEntry`
- `searchProteins(query, limit)` → `UniProtSearchResult`

### NCBI (`src/clients/ncbi.ts`)
- `esearch(db, term, retmax)`
- `esummary(db, ids)`
- `searchPubmed(query, retmax)`

### Ensembl (`src/clients/ensembl.ts`)
- `lookupSymbol(species, symbol)`
- `getSequence(id, molecule)`
- `getHomology(symbol, sourceSpecies, targetSpecies?)`

### Reactome (`src/clients/reactome.ts`)
- `pathwaysForProtein(accession, species)`
- `getPathway(stableId)`
- `getParticipants(stableId)`

All return typed shapes from `src/types/<api>.ts`.
