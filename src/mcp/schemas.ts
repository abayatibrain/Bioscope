import { z } from 'zod';

export const UniProtGetInput = z.object({
  accession: z.string().regex(/^[A-Z0-9]{6,10}$/, 'UniProt accession (e.g. P04637)'),
});

export const UniProtSearchInput = z.object({
  query: z.string().min(1),
  limit: z.number().int().positive().max(100).default(25),
});

export const NcbiPubmedSearchInput = z.object({
  query: z.string().min(1),
  retmax: z.number().int().positive().max(100).default(20),
});

export const NcbiGeneLookupInput = z.object({
  symbol: z.string().min(1),
  taxonomyId: z.number().int().positive().default(9606),
});

export const EnsemblLookupInput = z.object({
  species: z.string().default('human'),
  symbol: z.string().min(1),
});

export const EnsemblHomologyInput = z.object({
  symbol: z.string().min(1),
  sourceSpecies: z.string().default('human'),
  targetSpecies: z.string().optional(),
});

export const ReactomePathwaysForProteinInput = z.object({
  accession: z.string().regex(/^[A-Z0-9]{6,10}$/),
  species: z.string().default('Homo sapiens'),
});

export const ReactomeGetPathwayInput = z.object({
  stableId: z.string().regex(/^R-[A-Z]{3}-\d+$/, 'Reactome stable ID (e.g. R-HSA-69278)'),
});
