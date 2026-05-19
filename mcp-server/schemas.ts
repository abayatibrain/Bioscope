import { z } from 'zod';

export const LookupUniProtInput = z.object({
  accession: z.string().regex(/^[A-Z0-9]{6,10}$/, 'UniProt accession (e.g. P04637)'),
});

export const SearchUniProtInput = z.object({
  query: z.string().min(1),
  limit: z.number().int().positive().max(50).default(25),
});

export const GetGeneInfoInput = z.object({
  symbol: z.string().min(1),
  species: z
    .union([z.string(), z.number()])
    .default(9606)
    .describe('NCBI taxonomy ID or species name (default human = 9606)'),
});

export const SearchPubmedInput = z.object({
  query: z.string().min(1),
  since_year: z.number().int().min(1900).max(3000).optional(),
  retmax: z.number().int().positive().max(100).default(20),
});

export const GetPaperAbstractInput = z.object({
  pmid: z.string().regex(/^\d+$/, 'numeric PubMed ID'),
});

export const FindPathwaysInput = z.object({
  gene_symbol: z.string().min(1),
  species: z.string().default('Homo sapiens'),
  taxonomy_id: z.number().int().positive().default(9606),
});

export const GetEnsemblGeneInput = z.object({
  symbol: z.string().min(1),
  species: z.string().default('human'),
});
