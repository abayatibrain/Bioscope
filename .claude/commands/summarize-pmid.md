---
description: Fetch a PubMed abstract by PMID and condense it into a 3-bullet summary.
argument-hint: <pmid>
allowed-tools:
  - mcp__bioscope__get_paper_abstract
---

Call `get_paper_abstract(pmid="$ARGUMENTS")`.

Read the returned `abstract` text and produce **exactly three bullets**:

```
## PMID:$ARGUMENTS

- **Question:** <what the paper sets out to answer or test, in one line>
- **Approach:** <method / model / data used, in one line>
- **Finding:** <the headline result, in one line>
```

## Rules
- Each bullet ≤ 25 words.
- No introductions, no conclusions, no caveats — just the three bullets.
- If the abstract is empty or the PMID resolves nothing, output `## PMID:$ARGUMENTS\n\nNo abstract available.`
- Never speculate beyond the abstract text.
