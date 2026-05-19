export const API_BASE_URLS = {
  uniprot: 'https://rest.uniprot.org',
  ncbi: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils',
  ensembl: 'https://rest.ensembl.org',
  reactome: 'https://reactome.org/ContentService',
} as const;

export const DEFAULT_TIMEOUT_MS = 30_000;

export const CACHE_TTL_MS = {
  uniprot: 24 * 60 * 60 * 1000,
  ncbi: 6 * 60 * 60 * 1000,
  ensembl: 24 * 60 * 60 * 1000,
  reactome: 7 * 24 * 60 * 60 * 1000,
} as const;

export const RATE_LIMIT_PER_SEC = {
  uniprot: 10,
  ncbi_anon: 3,
  ncbi_keyed: 10,
  ensembl: 15,
  reactome: 10,
} as const;

export const USER_AGENT_PREFIX = 'bioscope/0.1';

export type ApiName = keyof typeof API_BASE_URLS;
