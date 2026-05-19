import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { esearch, esummary, getPaperAbstract, searchPubmed } from '../../src/clients/ncbi.js';
import { memo } from '../cache.js';
import { GetGeneInfoInput, GetPaperAbstractInput, SearchPubmedInput } from '../schemas.js';

const SPECIES_TO_TAXID: Record<string, number> = {
  human: 9606,
  mouse: 10090,
  rat: 10116,
  zebrafish: 7955,
  yeast: 559292,
};

function toTaxId(species: string | number): number {
  if (typeof species === 'number') return species;
  const key = species.toLowerCase();
  return SPECIES_TO_TAXID[key] ?? (Number(species) || 9606);
}

export function registerNcbiTools(server: McpServer): void {
  server.registerTool(
    'get_gene_info',
    {
      description: 'Look up a gene by HGNC symbol via NCBI Gene. Returns esummary records (full name, aliases, chromosome, summary).',
      inputSchema: GetGeneInfoInput.shape,
    },
    async ({ symbol, species }) => {
      const taxId = toTaxId(species);
      const records = await memo('ncbi:gene', `${taxId}:${symbol}`, async () => {
        const search = await esearch('gene', `${symbol}[Gene Name] AND ${taxId}[Taxonomy ID]`, 5);
        return esummary('gene', search.ids);
      });
      return { content: [{ type: 'text', text: JSON.stringify(records, null, 2) }] };
    },
  );

  server.registerTool(
    'search_pubmed',
    {
      description: 'Search PubMed and return ranked article summaries. Optional since_year filters to publications from that year onward.',
      inputSchema: SearchPubmedInput.shape,
    },
    async ({ query, since_year, retmax }) => {
      const articles = await memo(
        'ncbi:pubmed',
        `${retmax}:${since_year ?? ''}:${query}`,
        () => searchPubmed(query, retmax, since_year),
      );
      return { content: [{ type: 'text', text: JSON.stringify(articles, null, 2) }] };
    },
  );

  server.registerTool(
    'get_paper_abstract',
    {
      description: 'Fetch the full abstract text for a PubMed article by PMID.',
      inputSchema: GetPaperAbstractInput.shape,
    },
    async ({ pmid }) => {
      const result = await memo('ncbi:abstract', pmid, () => getPaperAbstract(pmid));
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    },
  );
}
