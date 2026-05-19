import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getHomology, lookupSymbol } from '../../clients/ensembl.js';
import { EnsemblHomologyInput, EnsemblLookupInput } from '../schemas.js';

export function registerEnsemblTools(server: McpServer): void {
  server.registerTool(
    'ensembl_lookup',
    {
      description: 'Look up an Ensembl gene by species and HGNC-style symbol.',
      inputSchema: EnsemblLookupInput.shape,
    },
    async ({ species, symbol }) => {
      const data = await lookupSymbol(species, symbol);
      return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
    },
  );

  server.registerTool(
    'ensembl_homology',
    {
      description: 'Get orthologues for a gene symbol across species via Ensembl Compara.',
      inputSchema: EnsemblHomologyInput.shape,
    },
    async ({ symbol, sourceSpecies, targetSpecies }) => {
      const data = await getHomology(symbol, sourceSpecies, targetSpecies);
      return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
    },
  );
}
