import { Command } from 'commander';
import { getPathway, getParticipants, pathwaysForProtein } from '../../../../src/clients/reactome.js';
import { render } from '../output.js';

export const pathwayCommand = new Command('pathway')
  .description('Reactome pathway lookup — accepts a stable ID or a UniProt accession')
  .argument('<id>', 'Reactome stable ID (R-HSA-...) or UniProt accession')
  .option('-t, --taxonomy <id>', 'NCBI taxonomy id (optional species filter)')
  .option('-f, --format <format>', 'json | table | markdown', 'markdown')
  .action(async (id: string, opts: { taxonomy?: string; format: 'json' | 'table' | 'markdown' }) => {
    if (/^R-[A-Z]{3}-\d+$/.test(id)) {
      const [pathway, participants] = await Promise.all([getPathway(id), getParticipants(id)]);
      process.stdout.write(render({ pathway, participants }, opts.format) + '\n');
    } else {
      const tax = opts.taxonomy ? Number(opts.taxonomy) : undefined;
      const pathways = await pathwaysForProtein(id, tax);
      process.stdout.write(render(pathways, opts.format) + '\n');
    }
  });
