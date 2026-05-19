import { Command } from 'commander';
import { getHomology } from '../../../../src/clients/ensembl.js';
import { render } from '../output.js';

export const orthologCommand = new Command('ortholog')
  .description('List orthologues for a gene symbol via Ensembl Compara')
  .argument('<symbol>', 'HGNC gene symbol')
  .option('-s, --species <species>', 'source species', 'human')
  .option('-t, --target <species>', 'target species (optional)')
  .option('-f, --format <format>', 'json | table | markdown', 'table')
  .action(async (symbol: string, opts: { species: string; target?: string; format: 'json' | 'table' | 'markdown' }) => {
    const homologies = await getHomology(symbol, opts.species, opts.target);
    process.stdout.write(render(homologies, opts.format) + '\n');
  });
