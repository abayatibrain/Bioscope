#!/usr/bin/env node
import { Command } from 'commander';
import { analyzeCommand } from './commands/analyze.js';
import { geneCommand } from './commands/gene.js';
import { literatureCommand } from './commands/literature.js';
import { orthologCommand } from './commands/ortholog.js';
import { pathwayCommand } from './commands/pathway.js';
import { proteinCommand } from './commands/protein.js';

const program = new Command();
program
  .name('bioscope')
  .description('Cell biology research assistant — UniProt, NCBI, Ensembl, Reactome + Agent SDK headless analyzer')
  .version('0.1.0');

// Headless Agent SDK analyzer (uses the bioscope MCP server programmatically).
program.addCommand(analyzeCommand);

// Direct CLI subcommands (bypass Claude, hit the upstream APIs through the clients).
program.addCommand(proteinCommand);
program.addCommand(geneCommand);
program.addCommand(pathwayCommand);
program.addCommand(orthologCommand);
program.addCommand(literatureCommand);

program.parseAsync(process.argv).catch((err) => {
  process.stderr.write(`bioscope error: ${err}\n`);
  process.exit(1);
});
