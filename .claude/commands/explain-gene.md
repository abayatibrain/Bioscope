---
description: Produce a markdown brief on a gene by chaining NCBI Gene → Reactome pathways → PubMed.
argument-hint: <gene-symbol>
allowed-tools:
  - mcp__bioscope__get_gene_info
  - mcp__bioscope__find_pathways
  - mcp__bioscope__search_pubmed
---

Produce a markdown brief on the gene `$ARGUMENTS`.

Run these three tools and combine the results:

1. `get_gene_info(symbol="$ARGUMENTS")` — official name, aliases, location, NCBI summary.
2. `find_pathways(gene_symbol="$ARGUMENTS")` — Reactome pathways the protein participates in (the tool resolves to a UniProt accession first).
3. `search_pubmed(query="$ARGUMENTS", since_year=2020, retmax=10)` — recent literature.

## Output format

```
# $ARGUMENTS — gene brief

## Identity
- **Official name:** …
- **Aliases:** …
- **Chromosomal location:** …
- **UniProt accession:** …
- **NCBI summary:** <1-2 sentences from get_gene_info>

## Pathways (Reactome)
- **R-HSA-XXXXX** — <pathway name>
- …
*(top 10 by apparent centrality; cite stable IDs verbatim)*

## Recent literature
- **PMID:<id>** — <title> (<journal>, <year>)
- …
*(top 5 most relevant from search_pubmed)*

## TL;DR
<2-3 sentences synthesizing identity + main pathway role + the most-cited recent finding>
```

## Rules
- Never fabricate identifiers. If a tool returned nothing, say so explicitly.
- Cite every Reactome stable ID and every PMID exactly as the tool returned them.
- Keep the TL;DR under 80 words.
