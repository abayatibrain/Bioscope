---
description: List orthologues for a gene symbol via Ensembl Compara.
argument-hint: <gene-symbol> [target-species]
allowed-tools:
  - mcp__bioscope__ensembl_homology
---

Call `ensembl_homology` for `$ARGUMENTS` (default source species: human).

Return a markdown table:

| Target species | Target gene | Type | % identity |
|---|---|---|---|

Sort by % identity descending. If a target species was specified, filter to it.
