import { describe, expect, it } from 'vitest';
import {
  EnsemblHomologyInput,
  EnsemblLookupInput,
  NcbiGeneLookupInput,
  NcbiPubmedSearchInput,
  ReactomeGetPathwayInput,
  ReactomePathwaysForProteinInput,
  UniProtGetInput,
  UniProtSearchInput,
} from '../../../src/mcp/schemas.js';

describe('MCP input schemas', () => {
  it('accepts a valid UniProt accession', () => {
    expect(UniProtGetInput.parse({ accession: 'P04637' }).accession).toBe('P04637');
  });

  it('rejects a malformed UniProt accession', () => {
    expect(() => UniProtGetInput.parse({ accession: 'lowercase' })).toThrow();
  });

  it('defaults the UniProt search limit', () => {
    expect(UniProtSearchInput.parse({ query: 'tp53' }).limit).toBe(25);
  });

  it('defaults the PubMed retmax', () => {
    expect(NcbiPubmedSearchInput.parse({ query: 'tp53' }).retmax).toBe(20);
  });

  it('defaults NCBI gene lookup to human taxonomy', () => {
    expect(NcbiGeneLookupInput.parse({ symbol: 'TP53' }).taxonomyId).toBe(9606);
  });

  it('defaults Ensembl species to human', () => {
    expect(EnsemblLookupInput.parse({ symbol: 'TP53' }).species).toBe('human');
  });

  it('accepts an Ensembl homology query without target species', () => {
    const parsed = EnsemblHomologyInput.parse({ symbol: 'TP53' });
    expect(parsed.sourceSpecies).toBe('human');
    expect(parsed.targetSpecies).toBeUndefined();
  });

  it('accepts a valid Reactome stable ID', () => {
    expect(ReactomeGetPathwayInput.parse({ stableId: 'R-HSA-69278' }).stableId).toBe('R-HSA-69278');
  });

  it('rejects a malformed Reactome stable ID', () => {
    expect(() => ReactomeGetPathwayInput.parse({ stableId: 'XYZ' })).toThrow();
  });

  it('defaults Reactome species to Homo sapiens', () => {
    expect(ReactomePathwaysForProteinInput.parse({ accession: 'P04637' }).species).toBe('Homo sapiens');
  });
});
