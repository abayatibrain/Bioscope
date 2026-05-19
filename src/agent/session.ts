import { query } from '@anthropic-ai/claude-agent-sdk';

export interface BioscopeQueryOptions {
  prompt: string;
  systemPrompt: string;
  maxTurns?: number;
}

export async function* runBioscopeQuery(opts: BioscopeQueryOptions): AsyncIterable<string> {
  const stream = query({
    prompt: opts.prompt,
    options: {
      systemPrompt: opts.systemPrompt,
      maxTurns: opts.maxTurns ?? 12,
      mcpServers: {
        bioscope: {
          type: 'stdio',
          command: 'bioscope-mcp',
        },
      },
      allowedTools: [
        'mcp__bioscope__uniprot_get',
        'mcp__bioscope__uniprot_search',
        'mcp__bioscope__ncbi_pubmed_search',
        'mcp__bioscope__ncbi_gene_lookup',
        'mcp__bioscope__ensembl_lookup',
        'mcp__bioscope__ensembl_homology',
        'mcp__bioscope__reactome_pathways_for_protein',
        'mcp__bioscope__reactome_get_pathway',
      ],
    },
  });

  for await (const event of stream) {
    if (event.type === 'assistant') {
      for (const block of event.message.content) {
        if (block.type === 'text') yield block.text;
      }
    }
  }
}
