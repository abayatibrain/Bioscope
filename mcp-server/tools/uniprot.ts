import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getEntry, searchProteins } from '../../src/clients/uniprot.js';
import { memo } from '../cache.js';
import { LookupUniProtInput, SearchUniProtInput } from '../schemas.js';

export function registerUniProtTools(server: McpServer): void {
  server.registerTool(
    'lookup_uniprot',
    {
      description: 'Fetch a single UniProt entry by accession. Returns normalized JSON with protein name, gene names, organism, sequence length, features, and cross-references.',
      inputSchema: LookupUniProtInput.shape,
    },
    async ({ accession }) => {
      const entry = await memo('uniprot:get', accession, () => getEntry(accession));
      return { content: [{ type: 'text', text: JSON.stringify(entry, null, 2) }] };
    },
  );

  server.registerTool(
    'search_uniprot',
    {
      description: 'Search UniProtKB and return matching entries (up to 50). Accepts UniProt query syntax (e.g. "gene:BRCA1 AND organism_id:9606").',
      inputSchema: SearchUniProtInput.shape,
    },
    async ({ query, limit }) => {
      const result = await memo('uniprot:search', `${limit}:${query}`, () => searchProteins(query, limit));
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    },
  );
}
