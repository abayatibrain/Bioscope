---
description: Composite gene report combining Ensembl annotation and NCBI Gene summary.
argument-hint: <gene-symbol> [species]
allowed-tools:
  - mcp__bioscope__get_ensembl_gene
  - mcp__bioscope__get_gene_info
---

Produce a composite report for gene `$ARGUMENTS`.

1. Call `get_ensembl_gene` (default species: human).
2. Call `get_gene_info` for the same symbol (default species: human).
3. Reconcile both sources into a single markdown report:
   - Ensembl gene ID + biotype + chromosomal location
   - NCBI Gene ID + official full name + aliases
   - Any disagreements between the two sources (call them out)
