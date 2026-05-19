---
description: Look up a protein by UniProt accession or gene symbol and summarize its key annotations.
argument-hint: <accession-or-symbol>
allowed-tools:
  - mcp__bioscope__lookup_uniprot
  - mcp__bioscope__search_uniprot
---

Look up `$ARGUMENTS` in UniProt.

- If it matches `^[A-Z0-9]{6,10}$`, call `lookup_uniprot` with that accession.
- Otherwise call `search_uniprot` with `gene:$ARGUMENTS AND organism_id:9606 AND reviewed:true` and pick the top entry.

Summarize as markdown:
- **Accession + ID**
- **Protein name + gene names**
- **Organism**
- **Sequence length**
- **Top 5 features** with positions
- **Cross-references** to PDB, Ensembl, Reactome (just IDs)
