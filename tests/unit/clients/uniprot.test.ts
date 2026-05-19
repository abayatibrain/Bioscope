import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('UniProt client', () => {
  const fixture = JSON.parse(
    readFileSync(join(__dirname, '../../fixtures/uniprot-p04637.json'), 'utf8'),
  );

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(fixture), { status: 200 })),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('maps a raw entry into the typed UniProtEntry shape', async () => {
    const { getEntry } = await import('../../../src/clients/uniprot.js');
    const entry = await getEntry('P04637');
    expect(entry.accession).toBe('P04637');
    expect(entry.proteinName).toContain('p53');
    expect(entry.geneNames).toEqual(['TP53']);
    expect(entry.organism.taxonomyId).toBe(9606);
    expect(entry.features[0]?.type).toBe('DOMAIN');
  });
});
