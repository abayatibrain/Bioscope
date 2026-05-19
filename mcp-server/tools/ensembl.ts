import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { lookupSymbol } from '../../src/clients/ensembl.js';
import { memo } from '../cache.js';
import { GetEnsemblGeneInput } from '../schemas.js';

export function registerEnsemblTools(server: McpServer): void {
  server.registerTool(
    'get_ensembl_gene',
    {
      description: 'Look up an Ensembl gene by HGNC symbol within a species (default human). Returns Ensembl ID, biotype, chromosomal location.',
      inputSchema: GetEnsemblGeneInput.shape,
    },
    async ({ symbol, species }) => {
      const data = await memo('ensembl:lookup', `${species}:${symbol}`, () => lookupSymbol(species, symbol));
      return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
    },
  );
}
