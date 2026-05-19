import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { esummary, esearch, searchPubmed } from '../../clients/ncbi.js';
import { NcbiGeneLookupInput, NcbiPubmedSearchInput } from '../schemas.js';

export function registerNcbiTools(server: McpServer): void {
  server.registerTool(
    'ncbi_pubmed_search',
    {
      description: 'Search PubMed and return ranked article summaries (PMID, title, journal, year, authors).',
      inputSchema: NcbiPubmedSearchInput.shape,
    },
    async ({ query, retmax }) => {
      const articles = await searchPubmed(query, retmax);
      return { content: [{ type: 'text', text: JSON.stringify(articles, null, 2) }] };
    },
  );

  server.registerTool(
    'ncbi_gene_lookup',
    {
      description: 'Look up a gene by HGNC symbol within an NCBI taxonomy id (default human = 9606).',
      inputSchema: NcbiGeneLookupInput.shape,
    },
    async ({ symbol, taxonomyId }) => {
      const search = await esearch('gene', `${symbol}[Gene Name] AND ${taxonomyId}[Taxonomy ID]`, 5);
      const summaries = await esummary('gene', search.ids);
      return { content: [{ type: 'text', text: JSON.stringify(summaries, null, 2) }] };
    },
  );
}
