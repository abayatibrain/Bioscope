import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getEntry, searchProteins } from '../../clients/uniprot.js';
import { UniProtGetInput, UniProtSearchInput } from '../schemas.js';

export function registerUniProtTools(server: McpServer): void {
  server.registerTool(
    'uniprot_get',
    {
      description: 'Fetch a UniProt entry by accession (e.g. P04637 for human TP53).',
      inputSchema: UniProtGetInput.shape,
    },
    async ({ accession }) => {
      const entry = await getEntry(accession);
      return { content: [{ type: 'text', text: JSON.stringify(entry, null, 2) }] };
    },
  );

  server.registerTool(
    'uniprot_search',
    {
      description: 'Search UniProtKB. Supports field queries (e.g. "gene:BRCA1 AND organism_id:9606").',
      inputSchema: UniProtSearchInput.shape,
    },
    async ({ query, limit }) => {
      const result = await searchProteins(query, limit);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    },
  );
}
