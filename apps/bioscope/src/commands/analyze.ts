import { readFileSync, writeFileSync } from 'node:fs';
import { Command } from 'commander';
import { analyzeGeneList } from '../analyze.js';

export const analyzeCommand = new Command('analyze')
  .description('Read a gene list and produce a combined markdown brief (uses /explain-gene logic per gene)')
  .argument('<genes-file>', 'path to a newline-separated gene-symbol file (# comments allowed)')
  .option('-o, --out <path>', 'write report to this path (default: stdout)')
  .option('--max-concurrency <n>', 'how many genes to analyze in parallel', '2')
  .action(async (geneFile: string, opts: { out?: string; maxConcurrency: string }) => {
    const raw = readFileSync(geneFile, 'utf8');
    const genes = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('#'));

    if (genes.length === 0) {
      process.stderr.write(`bioscope analyze: no gene symbols found in ${geneFile}\n`);
      process.exit(2);
    }

    process.stderr.write(`bioscope analyze: ${genes.length} genes from ${geneFile}\n`);

    const report = await analyzeGeneList(genes, {
      concurrency: Math.max(1, Number(opts.maxConcurrency) || 1),
      onProgress: (gene, idx, total) => {
        process.stderr.write(`  [${idx + 1}/${total}] ${gene}\n`);
      },
    });

    if (opts.out) {
      writeFileSync(opts.out, report, 'utf8');
      process.stderr.write(`bioscope analyze: wrote ${opts.out}\n`);
    } else {
      process.stdout.write(report);
    }
  });
