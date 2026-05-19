#!/usr/bin/env node
import { Command } from 'commander';
import { geneCommand } from './commands/gene.js';
import { literatureCommand } from './commands/literature.js';
import { orthologCommand } from './commands/ortholog.js';
import { pathwayCommand } from './commands/pathway.js';
import { proteinCommand } from './commands/protein.js';

const program = new Command();
program
  .name('bioscope')
  .description('Cell biology research assistant — UniProt, NCBI, Ensembl, Reactome')
  .version('0.1.0');

program.addCommand(proteinCommand);
program.addCommand(geneCommand);
program.addCommand(pathwayCommand);
program.addCommand(literatureCommand);
program.addCommand(orthologCommand);

program.parseAsync(process.argv).catch((err) => {
  process.stderr.write(`bioscope error: ${err}\n`);
  process.exit(1);
});
