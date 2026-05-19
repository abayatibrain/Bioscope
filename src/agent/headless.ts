#!/usr/bin/env node
import { HEADLESS_SYSTEM_PROMPT } from './prompts.js';
import { runBioscopeQuery } from './session.js';

async function main(): Promise<void> {
  const prompt = process.argv.slice(2).join(' ').trim();
  if (!prompt) {
    process.stderr.write('usage: bioscope-agent "<research question>"\n');
    process.exit(2);
  }
  for await (const chunk of runBioscopeQuery({ prompt, systemPrompt: HEADLESS_SYSTEM_PROMPT })) {
    process.stdout.write(chunk);
  }
  process.stdout.write('\n');
}

main().catch((err) => {
  process.stderr.write(`agent error: ${err}\n`);
  process.exit(1);
});
