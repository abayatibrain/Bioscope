import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('Ensembl client', () => {
  const fixture = JSON.parse(
    readFileSync(join(__dirname, '../../fixtures/ensembl-lookup.json'), 'utf8'),
  );

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(fixture), { status: 200 })),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('looks up a gene by symbol', async () => {
    const { lookupSymbol } = await import('../../../src/clients/ensembl.js');
    const data = await lookupSymbol('human', 'TP53');
    expect(data.id).toBe('ENSG00000141510');
    expect(data.biotype).toBe('protein_coding');
  });
});
