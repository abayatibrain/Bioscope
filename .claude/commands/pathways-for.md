---
description: List Reactome pathways for a gene with formatted output.
argument-hint: <gene-symbol>
allowed-tools:
  - mcp__bioscope__find_pathways
---

Call `find_pathways(gene_symbol="$ARGUMENTS")`.

The tool resolves `$ARGUMENTS` to a UniProt accession (default human, taxonomy 9606) and queries Reactome.

## Output format

```
# Pathways for $ARGUMENTS

**UniProt accession:** <accession>

| Stable ID | Pathway | In disease? |
|---|---|---|
| R-HSA-XXXXX | <displayName> | yes/no |
| … | … | … |
```

If the tool returns `accession: null`, output:

```
# Pathways for $ARGUMENTS

No reviewed UniProt entry found for this gene symbol in human (taxonomy 9606). Try a different species or check the symbol spelling.
```

## Rules
- Show every pathway returned (don't truncate).
- Sort by stable ID ascending.
- Don't editorialize — just the table.
