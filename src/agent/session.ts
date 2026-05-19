import { query } from '@anthropic-ai/claude-agent-sdk';

export interface BioscopeQueryOptions {
  prompt: string;
  systemPrompt: string;
  maxTurns?: number;
}

export const BIOSCOPE_TOOLS = [
  'mcp__bioscope__lookup_uniprot',
  'mcp__bioscope__search_uniprot',
  'mcp__bioscope__get_gene_info',
  'mcp__bioscope__search_pubmed',
  'mcp__bioscope__get_paper_abstract',
  'mcp__bioscope__find_pathways',
  'mcp__bioscope__get_ensembl_gene',
] as const;

export async function* runBioscopeQuery(opts: BioscopeQueryOptions): AsyncIterable<string> {
  const stream = query({
    prompt: opts.prompt,
    options: {
      systemPrompt: opts.systemPrompt,
      maxTurns: opts.maxTurns ?? 12,
      mcpServers: {
        bioscope: {
          type: 'stdio',
          command: 'node',
          args: ['./dist/mcp-server/server.js'],
        },
      },
      allowedTools: [...BIOSCOPE_TOOLS],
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
