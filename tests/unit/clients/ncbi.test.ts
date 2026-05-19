import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('NCBI client', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.includes('esearch.fcgi')) {
          return new Response(
            JSON.stringify({
              esearchresult: { count: '1', retmax: '1', retstart: '0', idlist: ['12345678'] },
            }),
            { status: 200 },
          );
        }
        return new Response(
          JSON.stringify({
            result: {
              uids: ['12345678'],
              '12345678': { uid: '12345678', title: 'Sample', source: 'J. Ex.', pubdate: '2024 Jan' },
            },
          }),
          { status: 200 },
        );
      }),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('searches PubMed and returns mapped articles', async () => {
    const { searchPubmed } = await import('../../../src/clients/ncbi.js');
    const articles = await searchPubmed('tp53', 1);
    expect(articles).toHaveLength(1);
    expect(articles[0]?.pmid).toBe('12345678');
    expect(articles[0]?.year).toBe(2024);
  });
});
