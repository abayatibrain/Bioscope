// Headless Agent SDK analyzer.
//
// For each gene symbol, spawns an Agent SDK query that uses the bioscope
// MCP server (registered programmatically) and asks the model to run
// /explain-gene's tool chain: get_gene_info → find_pathways → search_pubmed.
//
// Combines per-gene markdown into one report.

import { query } from '@anthropic-ai/claude-agent-sdk';

export interface AnalyzeOptions {
  concurrency?: number;
  onProgress?: (gene: string, index: number, total: number) => void;
}

const PER_GENE_SYSTEM_PROMPT = `You are bioscope's headless analyzer.

For the gene you are given, run this exact chain of MCP tools and produce a markdown brief:

1. mcp__bioscope__get_gene_info(symbol=<GENE>) — official name, aliases, NCBI summary.
2. mcp__bioscope__find_pathways(gene_symbol=<GENE>) — Reactome pathways (the tool resolves to UniProt first).
3. mcp__bioscope__search_pubmed(query=<GENE>, since_year=2020, retmax=10) — recent literature.

Output a single markdown section with this structure:

## <GENE>

### Identity
- **Official name:** ...
- **Aliases:** ...
- **UniProt accession:** ...
- **NCBI summary:** <1-2 sentences>

### Pathways (Reactome)
- **R-HSA-XXXXX** — <pathway name>
- ... (top 10 by apparent centrality)

### Recent literature
- **PMID:<id>** — <title> (<journal>, <year>)
- ... (top 5)

### TL;DR
<2-3 sentences synthesizing identity + main pathway role + most-cited recent finding>

Rules:
- Never fabricate identifiers. If a tool returns nothing, say so.
- Cite IDs verbatim from tool output.
- TL;DR ≤ 80 words.
- Output ONLY the markdown section, no preamble.`;

const BIOSCOPE_TOOL_NAMES = [
  'mcp__bioscope__get_gene_info',
  'mcp__bioscope__find_pathways',
  'mcp__bioscope__search_pubmed',
  'mcp__bioscope__lookup_uniprot',
];

async function analyzeOne(gene: string): Promise<string> {
  const stream = query({
    prompt: `Analyze the gene ${gene}.`,
    options: {
      systemPrompt: PER_GENE_SYSTEM_PROMPT,
      maxTurns: 8,
      mcpServers: {
        bioscope: {
          type: 'stdio',
          command: 'node',
          args: ['./dist/mcp-server/server.js'],
        },
      },
      allowedTools: BIOSCOPE_TOOL_NAMES,
    },
  });

  let text = '';
  for await (const event of stream) {
    if (event.type === 'assistant') {
      for (const block of event.message.content) {
        if (block.type === 'text') text += block.text;
      }
    }
  }
  return text.trim();
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  async function worker(): Promise<void> {
    while (true) {
      const idx = cursor++;
      if (idx >= items.length) return;
      results[idx] = await fn(items[idx] as T, idx);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export async function analyzeGeneList(
  genes: string[],
  opts: AnalyzeOptions = {},
): Promise<string> {
  const concurrency = opts.concurrency ?? 2;
  const sections = await mapWithConcurrency(genes, concurrency, async (gene, idx) => {
    opts.onProgress?.(gene, idx, genes.length);
    try {
      return await analyzeOne(gene);
    } catch (err) {
      return `## ${gene}\n\n_bioscope: analysis failed — ${(err as Error).message}_\n`;
    }
  });

  const header = [
    '# bioscope gene analysis report',
    '',
    `_${genes.length} gene${genes.length === 1 ? '' : 's'} analyzed via bioscope MCP tools (get_gene_info → find_pathways → search_pubmed)._`,
    `_Generated: ${new Date().toISOString()}_`,
    '',
    '---',
    '',
  ].join('\n');

  return header + sections.join('\n\n---\n\n') + '\n';
}
