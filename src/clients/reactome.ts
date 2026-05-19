import { API_BASE_URLS, RATE_LIMIT_PER_SEC } from '../config/constants.js';
import { apiFetch } from '../lib/http.js';
import { configureBucket } from '../lib/rate-limit.js';
import type { ReactomeParticipant, ReactomePathway } from '../types/reactome.js';

const HOST = new URL(API_BASE_URLS.reactome).host;
configureBucket(HOST, RATE_LIMIT_PER_SEC.reactome);

export async function pathwaysForProtein(
  uniprotAccession: string,
  speciesTaxonomyId?: number,
): Promise<ReactomePathway[]> {
  return apiFetch<ReactomePathway[]>(API_BASE_URLS.reactome, {
    api: 'reactome',
    host: HOST,
    path: `data/mapping/UniProt/${encodeURIComponent(uniprotAccession)}/pathways`,
    query: speciesTaxonomyId ? { species: speciesTaxonomyId } : {},
  });
}

export async function getPathway(stableId: string): Promise<ReactomePathway> {
  return apiFetch<ReactomePathway>(API_BASE_URLS.reactome, {
    api: 'reactome',
    host: HOST,
    path: `data/pathway/${encodeURIComponent(stableId)}`,
  });
}

export async function getParticipants(stableId: string): Promise<ReactomeParticipant[]> {
  return apiFetch<ReactomeParticipant[]>(API_BASE_URLS.reactome, {
    api: 'reactome',
    host: HOST,
    path: `data/pathway/${encodeURIComponent(stableId)}/participants`,
  });
}
