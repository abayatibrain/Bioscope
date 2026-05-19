import { describe, it } from 'vitest';

// End-to-end CLI test: exec `node dist/cli/index.js <subcommand>` with
// mocked HTTP and assert stdout shape. Skipped by default.

describe.skip('CLI end-to-end (integration)', () => {
  it('runs `bioscope protein P04637`', async () => {
    // TODO: spawn node, capture stdout, validate markdown output
  });
});
