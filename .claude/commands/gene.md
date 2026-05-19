---
description: Composite gene report combining Ensembl annotation and NCBI Gene summary.
argument-hint: <gene-symbol> [species]
allowed-tools:
  - mcp__bioscope__ensembl_lookup
  - mcp__bioscope__ncbi_gene_lookup
---

Produce a composite report for gene `$ARGUMENTS`.

1. Call `ensembl_lookup` (default species: human).
2. Call `ncbi_gene_lookup` for the same symbol (taxonomy 9606 for human).
3. Reconcile both sources into a single markdown report:
   - Ensembl gene ID + biotype + chromosomal location
   - NCBI Gene ID + official full name
   - Any disagreements between the two sources (call them out)
