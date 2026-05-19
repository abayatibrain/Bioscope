import { describe, expect, it } from 'vitest';
import {
  FindPathwaysInput,
  GetEnsemblGeneInput,
  GetGeneInfoInput,
  GetPaperAbstractInput,
  LookupUniProtInput,
  SearchPubmedInput,
  SearchUniProtInput,
} from '../schemas.js';

describe('MCP input schemas', () => {
  it('lookup_uniprot accepts a valid accession', () => {
    expect(LookupUniProtInput.parse({ accession: 'P04637' }).accession).toBe('P04637');
  });

  it('lookup_uniprot rejects malformed accession', () => {
    expect(() => LookupUniProtInput.parse({ accession: 'lowercase' })).toThrow();
  });

  it('search_uniprot defaults limit to 25', () => {
    expect(SearchUniProtInput.parse({ query: 'tp53' }).limit).toBe(25);
  });

  it('get_gene_info defaults species to 9606', () => {
    expect(GetGeneInfoInput.parse({ symbol: 'TP53' }).species).toBe(9606);
  });

  it('get_gene_info accepts a species name string', () => {
    expect(GetGeneInfoInput.parse({ symbol: 'Trp53', species: 'mouse' }).species).toBe('mouse');
  });

  it('search_pubmed defaults retmax and treats since_year as optional', () => {
    const parsed = SearchPubmedInput.parse({ query: 'tp53' });
    expect(parsed.retmax).toBe(20);
    expect(parsed.since_year).toBeUndefined();
  });

  it('search_pubmed accepts since_year', () => {
    expect(SearchPubmedInput.parse({ query: 'tp53', since_year: 2020 }).since_year).toBe(2020);
  });

  it('get_paper_abstract requires a numeric pmid', () => {
    expect(GetPaperAbstractInput.parse({ pmid: '12345678' }).pmid).toBe('12345678');
    expect(() => GetPaperAbstractInput.parse({ pmid: 'abc' })).toThrow();
  });

  it('find_pathways defaults species and taxonomy', () => {
    const parsed = FindPathwaysInput.parse({ gene_symbol: 'TP53' });
    expect(parsed.species).toBe('Homo sapiens');
    expect(parsed.taxonomy_id).toBe(9606);
  });

  it('get_ensembl_gene defaults species to human', () => {
    expect(GetEnsemblGeneInput.parse({ symbol: 'TP53' }).species).toBe('human');
  });
});
