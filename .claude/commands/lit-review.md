---
description: Literature mini-review — search PubMed, fetch the top 5 abstracts, synthesize.
argument-hint: <free-text-query>
allowed-tools:
  - mcp__bioscope__search_pubmed
  - mcp__bioscope__get_paper_abstract
---

Run a focused PubMed literature review on `$ARGUMENTS`.

1. `search_pubmed(query="$ARGUMENTS", since_year=2020, retmax=20)`
2. Pick the **top 5** by apparent relevance (title quality, journal, citation density implied by source).
3. For each of those 5, call `get_paper_abstract(pmid=<pmid>)` to read the full abstract.

## Output format

```
# Literature review: $ARGUMENTS

## Top 5 papers
1. **PMID:<id>** — <title> (<journal>, <year>)
   <2-sentence summary derived from the abstract>
2. …

## Cross-cutting findings
<2-3 short paragraphs grouping common themes across the 5 abstracts; cite PMIDs inline as [PMID:…]>

## Gaps / open questions
- <bullet>
- <bullet>
```

## Rules
- Use *only* the abstracts you actually fetched. Never extrapolate beyond the text.
- If `search_pubmed` returned fewer than 5 hits, work with what you got and say so.
- Synthesis section ≤ 200 words.
