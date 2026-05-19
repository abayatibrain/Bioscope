---
description: Look up a protein by UniProt accession or gene symbol and summarize its key annotations.
argument-hint: <accession-or-symbol>
allowed-tools:
  - mcp__bioscope__uniprot_get
  - mcp__bioscope__uniprot_search
---

Look up `$ARGUMENTS` in UniProt.

- If it matches `^[A-Z0-9]{6,10}$`, call `uniprot_get` with that accession.
- Otherwise call `uniprot_search` with `gene:$ARGUMENTS AND organism_id:9606` (default to human) and pick the reviewed Swiss-Prot entry.

Summarize as markdown:
- **Accession + ID**
- **Protein name + gene names**
- **Organism**
- **Sequence length**
- **Top 5 features** (domains, active sites, modifications) with positions
- **Cross-references** to PDB, Ensembl, Reactome (just IDs)
