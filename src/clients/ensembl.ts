import { API_BASE_URLS, RATE_LIMIT_PER_SEC } from '../config/constants.js';
import { apiFetch } from '../lib/http.js';
import { configureBucket } from '../lib/rate-limit.js';
import type { EnsemblHomology, EnsemblLookup, EnsemblSequence } from '../types/ensembl.js';

const HOST = new URL(API_BASE_URLS.ensembl).host;
configureBucket(HOST, RATE_LIMIT_PER_SEC.ensembl);

export async function lookupSymbol(species: string, symbol: string): Promise<EnsemblLookup> {
  return apiFetch<EnsemblLookup>(API_BASE_URLS.ensembl, {
    api: 'ensembl',
    host: HOST,
    path: `/lookup/symbol/${encodeURIComponent(species)}/${encodeURIComponent(symbol)}`,
    query: { expand: 0 },
  });
}

export async function getSequence(id: string, molecule: 'cdna' | 'protein' = 'protein'): Promise<EnsemblSequence> {
  return apiFetch<EnsemblSequence>(API_BASE_URLS.ensembl, {
    api: 'ensembl',
    host: HOST,
    path: `/sequence/id/${encodeURIComponent(id)}`,
    query: { type: molecule },
  });
}

export async function getHomology(symbol: string, sourceSpecies = 'human', targetSpecies?: string): Promise<EnsemblHomology[]> {
  const query: Record<string, string | number> = { type: 'orthologues', format: 'condensed' };
  if (targetSpecies) query.target_species = targetSpecies;
  const raw = await apiFetch<{ data: { homologies: EnsemblHomology[] }[] }>(API_BASE_URLS.ensembl, {
    api: 'ensembl',
    host: HOST,
    path: `/homology/symbol/${encodeURIComponent(sourceSpecies)}/${encodeURIComponent(symbol)}`,
    query,
  });
  return raw.data.flatMap((d) => d.homologies);
}
