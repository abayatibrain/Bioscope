import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { pathwaysForProtein } from '../../src/clients/reactome.js';
import { resolveSymbolToAccession } from '../../src/clients/uniprot.js';
import { memo } from '../cache.js';
import { FindPathwaysInput } from '../schemas.js';

export function registerReactomeTools(server: McpServer): void {
  server.registerTool(
    'find_pathways',
    {
      description: 'Find Reactome pathways containing a gene. Resolves the gene symbol to a UniProt accession via UniProt, then queries Reactome for pathways containing that protein.',
      inputSchema: FindPathwaysInput.shape,
    },
    async ({ gene_symbol, species, taxonomy_id }) => {
      const accession = await memo(
        'uniprot:symbol2acc',
        `${taxonomy_id}:${gene_symbol}`,
        () => resolveSymbolToAccession(gene_symbol, taxonomy_id),
      );
      if (!accession) {
        return {
          content: [
            { type: 'text', text: JSON.stringify({ gene_symbol, accession: null, pathways: [], note: 'No reviewed UniProt entry found for this gene symbol.' }, null, 2) },
          ],
        };
      }
      const pathways = await memo(
        'reactome:pathways',
        `${taxonomy_id}:${accession}`,
        () => pathwaysForProtein(accession, taxonomy_id),
      );
      return {
        content: [{ type: 'text', text: JSON.stringify({ gene_symbol, accession, species, taxonomy_id, pathways }, null, 2) }],
      };
    },
  );
}
