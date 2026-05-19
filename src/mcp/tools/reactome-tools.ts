import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getPathway, getParticipants, pathwaysForProtein } from '../../clients/reactome.js';
import { ReactomeGetPathwayInput, ReactomePathwaysForProteinInput } from '../schemas.js';

export function registerReactomeTools(server: McpServer): void {
  server.registerTool(
    'reactome_pathways_for_protein',
    {
      description: 'List Reactome pathways containing a given UniProt accession.',
      inputSchema: ReactomePathwaysForProteinInput.shape,
    },
    async ({ accession, species }) => {
      const pathways = await pathwaysForProtein(accession, species);
      return { content: [{ type: 'text', text: JSON.stringify(pathways, null, 2) }] };
    },
  );

  server.registerTool(
    'reactome_get_pathway',
    {
      description: 'Fetch a Reactome pathway and its participants by stable ID (e.g. R-HSA-69278).',
      inputSchema: ReactomeGetPathwayInput.shape,
    },
    async ({ stableId }) => {
      const [pathway, participants] = await Promise.all([
        getPathway(stableId),
        getParticipants(stableId),
      ]);
      return { content: [{ type: 'text', text: JSON.stringify({ pathway, participants }, null, 2) }] };
    },
  );
}
