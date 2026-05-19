import { API_BASE_URLS, RATE_LIMIT_PER_SEC } from '../config/constants.js';
import { apiFetch } from '../lib/http.js';
import { configureBucket } from '../lib/rate-limit.js';
import type { UniProtEntry, UniProtSearchResult } from '../types/uniprot.js';

const HOST = new URL(API_BASE_URLS.uniprot).host;
configureBucket(HOST, RATE_LIMIT_PER_SEC.uniprot);

interface RawEntry {
  primaryAccession: string;
  uniProtkbId: string;
  proteinDescription?: { recommendedName?: { fullName?: { value?: string } } };
  genes?: { geneName?: { value?: string } }[];
  organism?: { taxonId?: number; scientificName?: string };
  sequence?: { length: number; molWeight?: number; crc64?: string; value?: string };
  features?: { type: string; description?: string; location: { start: { value: number }; end: { value: number } } }[];
  comments?: { commentType?: string; texts?: { value?: string }[] }[];
  uniProtKBCrossReferences?: { database: string; id: string }[];
}

function extractFunction(raw: RawEntry): string {
  const fn = (raw.comments ?? []).filter((c) => c.commentType === 'FUNCTION');
  return fn
    .flatMap((c) => c.texts ?? [])
    .map((t) => t.value ?? '')
    .filter(Boolean)
    .join(' ');
}

function mapEntry(raw: RawEntry): UniProtEntry {
  return {
    accession: raw.primaryAccession,
    id: raw.uniProtkbId,
    proteinName: raw.proteinDescription?.recommendedName?.fullName?.value ?? '',
    geneNames: (raw.genes ?? []).map((g) => g.geneName?.value).filter((v): v is string => !!v),
    organism: {
      taxonomyId: raw.organism?.taxonId ?? 0,
      scientificName: raw.organism?.scientificName ?? '',
    },
    sequence: {
      length: raw.sequence?.length ?? 0,
      checksum: raw.sequence?.crc64 ?? '',
      ...(raw.sequence?.value !== undefined ? { value: raw.sequence.value } : {}),
    },
    function: extractFunction(raw),
    features: (raw.features ?? []).map((f) => ({
      type: f.type,
      ...(f.description !== undefined ? { description: f.description } : {}),
      begin: f.location.start.value,
      end: f.location.end.value,
    })),
    crossRefs: (raw.uniProtKBCrossReferences ?? []).map((x) => ({ database: x.database, id: x.id })),
  };
}

export async function getEntry(accession: string): Promise<UniProtEntry> {
  const raw = await apiFetch<RawEntry>(API_BASE_URLS.uniprot, {
    api: 'uniprot',
    host: HOST,
    path: `/uniprotkb/${encodeURIComponent(accession)}`,
  });
  return mapEntry(raw);
}

export async function resolveSymbolToAccession(
  symbol: string,
  taxonomyId = 9606,
): Promise<string | undefined> {
  const raw = await apiFetch<{ results: { primaryAccession: string }[] }>(
    API_BASE_URLS.uniprot,
    {
      api: 'uniprot',
      host: HOST,
      path: '/uniprotkb/search',
      query: {
        query: `gene_exact:${symbol} AND organism_id:${taxonomyId} AND reviewed:true`,
        size: 1,
        fields: 'accession',
        format: 'json',
      },
    },
  );
  return raw.results[0]?.primaryAccession;
}

export async function searchProteins(
  query: string,
  limit = 25,
): Promise<UniProtSearchResult> {
  const raw = await apiFetch<{ results: RawEntry[]; total?: number }>(
    API_BASE_URLS.uniprot,
    {
      api: 'uniprot',
      host: HOST,
      path: '/uniprotkb/search',
      query: { query, size: limit, format: 'json' },
    },
  );
  return { entries: raw.results.map(mapEntry), total: raw.total ?? raw.results.length };
}
