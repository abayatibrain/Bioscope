import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('Reactome client', () => {
  const fixture = JSON.parse(
    readFileSync(join(__dirname, '../../fixtures/reactome-pathway.json'), 'utf8'),
  );

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(fixture), { status: 200 })),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('fetches a pathway by stable id', async () => {
    const { getPathway } = await import('../../../src/clients/reactome.js');
    const pathway = await getPathway('R-HSA-69278');
    expect(pathway.stId).toBe('R-HSA-69278');
    expect(pathway.displayName).toContain('Cell Cycle');
  });
});
