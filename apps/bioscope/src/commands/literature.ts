import { Command } from 'commander';
import { LITERATURE_REVIEWER_PROMPT } from '../../../../src/agent/prompts.js';
import { runBioscopeQuery } from '../../../../src/agent/session.js';

export const literatureCommand = new Command('literature')
  .description('Run the literature-reviewer agent on a PubMed query and synthesize findings')
  .argument('<query...>', 'free-text search query')
  .action(async (queryParts: string[]) => {
    const query = queryParts.join(' ');
    for await (const chunk of runBioscopeQuery({
      prompt: query,
      systemPrompt: LITERATURE_REVIEWER_PROMPT,
    })) {
      process.stdout.write(chunk);
    }
    process.stdout.write('\n');
  });
