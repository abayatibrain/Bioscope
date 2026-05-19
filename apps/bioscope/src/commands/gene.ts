import { Command } from 'commander';
import { lookupSymbol } from '../../../../src/clients/ensembl.js';
import { esearch, esummary } from '../../../../src/clients/ncbi.js';
import { render } from '../output.js';

export const geneCommand = new Command('gene')
  .description('Composite gene lookup across Ensembl and NCBI Gene')
  .argument('<symbol>', 'HGNC gene symbol (e.g. BRCA1)')
  .option('-s, --species <species>', 'Ensembl species name', 'human')
  .option('-t, --taxonomy <id>', 'NCBI taxonomy id', '9606')
  .option('-f, --format <format>', 'json | table | markdown', 'markdown')
  .action(async (symbol: string, opts: { species: string; taxonomy: string; format: 'json' | 'table' | 'markdown' }) => {
    const [ensembl, search] = await Promise.all([
      lookupSymbol(opts.species, symbol),
      esearch('gene', `${symbol}[Gene Name] AND ${opts.taxonomy}[Taxonomy ID]`, 5),
    ]);
    const ncbi = await esummary('gene', search.ids);
    process.stdout.write(render({ ensembl, ncbi }, opts.format) + '\n');
  });
