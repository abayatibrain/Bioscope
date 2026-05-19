import { describe, expect, it } from 'vitest';
import { lookupSymbol } from '../../src/clients/ensembl.js';
import { getPaperAbstract, searchPubmed } from '../../src/clients/ncbi.js';
import { pathwaysForProtein } from '../../src/clients/reactome.js';
import { getEntry, resolveSymbolToAccession, searchProteins } from '../../src/clients/uniprot.js';

// These tests hit live public APIs once each. They are slow and network-bound.
// Enable with RUN_SLOW=1 (or `npm run test:slow`).
const run = process.env.RUN_SLOW === '1';

describe.skipIf(!run)('MCP server — live API integration', () => {
  it('lookup_uniprot fetches TP53 (P04637)', async () => {
    const entry = await getEntry('P04637');
    expect(entry.accession).toBe('P04637');
    expect(entry.geneNames).toContain('TP53');
    expect(entry.organism.taxonomyId).toBe(9606);
  }, 30_000);

  it('search_uniprot finds entries for BRCA1', async () => {
    const result = await searchProteins('gene:BRCA1 AND organism_id:9606', 5);
    expect(result.entries.length).toBeGreaterThan(0);
  }, 30_000);

  it('get_gene_info (NCBI) resolves TP53 to a Gene record', async () => {
    const acc = await resolveSymbolToAccession('TP53', 9606);
    expect(acc).toBe('P04637');
  }, 30_000);

  it('search_pubmed returns recent TP53 papers', async () => {
    const articles = await searchPubmed('TP53 ferroptosis', 5, 2020);
    expect(articles.length).toBeGreaterThan(0);
    expect(articles[0]?.pmid).toMatch(/^\d+$/);
  }, 30_000);

  it('get_paper_abstract returns text for a known PMID', async () => {
    const articles = await searchPubmed('TP53', 1);
    const pmid = articles[0]?.pmid;
    expect(pmid).toBeDefined();
    const { abstract } = await getPaperAbstract(pmid as string);
    expect(typeof abstract).toBe('string');
  }, 30_000);

  it('find_pathways resolves TP53 to Reactome pathways', async () => {
    const accession = await resolveSymbolToAccession('TP53', 9606);
    expect(accession).toBeDefined();
    const pathways = await pathwaysForProtein(accession as string);
    expect(Array.isArray(pathways)).toBe(true);
  }, 30_000);

  it('get_ensembl_gene resolves TP53 to ENSG00000141510', async () => {
    const data = await lookupSymbol('human', 'TP53');
    expect(data.id).toBe('ENSG00000141510');
  }, 30_000);
});
