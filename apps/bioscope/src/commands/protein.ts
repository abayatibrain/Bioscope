import { Command } from 'commander';
import { getEntry } from '../../../../src/clients/uniprot.js';
import { render } from '../output.js';

export const proteinCommand = new Command('protein')
  .description('Fetch a UniProt entry by accession (e.g. P04637 for human TP53)')
  .argument('<accession>', 'UniProt accession')
  .option('-f, --format <format>', 'json | table | markdown', 'markdown')
  .action(async (accession: string, opts: { format: 'json' | 'table' | 'markdown' }) => {
    const entry = await getEntry(accession);
    process.stdout.write(render(entry, opts.format) + '\n');
  });
