import { API_BASE_URLS, RATE_LIMIT_PER_SEC } from '../config/constants.js';
import { env } from '../config/env.js';
import { apiFetch } from '../lib/http.js';
import { configureBucket } from '../lib/rate-limit.js';
import type { ESearchResult, ESummaryRecord, NcbiDatabase, PubmedArticle } from '../types/ncbi.js';

const HOST = new URL(API_BASE_URLS.ncbi).host;
configureBucket(
  HOST,
  env().NCBI_API_KEY ? RATE_LIMIT_PER_SEC.ncbi_keyed : RATE_LIMIT_PER_SEC.ncbi_anon,
);

function commonQuery(): Record<string, string> {
  const q: Record<string, string> = { retmode: 'json', tool: 'bioscope' };
  const e = env();
  if (e.NCBI_API_KEY) q.api_key = e.NCBI_API_KEY;
  if (e.BIOSCOPE_CONTACT_EMAIL) q.email = e.BIOSCOPE_CONTACT_EMAIL;
  return q;
}

export async function esearch(db: NcbiDatabase, term: string, retmax = 20): Promise<ESearchResult> {
  const raw = await apiFetch<{ esearchresult: { count: string; retmax: string; retstart: string; idlist: string[]; webenv?: string; querykey?: string } }>(
    API_BASE_URLS.ncbi,
    { api: 'ncbi', host: HOST, path: 'esearch.fcgi', query: { db, term, retmax, ...commonQuery() } },
  );
  const r = raw.esearchresult;
  return {
    count: Number(r.count),
    retmax: Number(r.retmax),
    retstart: Number(r.retstart),
    ids: r.idlist,
    ...(r.webenv !== undefined ? { webEnv: r.webenv } : {}),
    ...(r.querykey !== undefined ? { queryKey: r.querykey } : {}),
  };
}

export async function esummary(db: NcbiDatabase, ids: string[]): Promise<ESummaryRecord[]> {
  if (ids.length === 0) return [];
  const raw = await apiFetch<{ result: Record<string, unknown> & { uids?: string[] } }>(
    API_BASE_URLS.ncbi,
    { api: 'ncbi', host: HOST, path: 'esummary.fcgi', query: { db, id: ids.join(','), ...commonQuery() } },
  );
  const uids: string[] = raw.result.uids ?? ids;
  return uids.map((uid) => {
    const rec = (raw.result[uid] ?? {}) as Partial<ESummaryRecord>;
    return { ...rec, uid };
  });
}

export async function getPaperAbstract(pmid: string): Promise<{ pmid: string; abstract: string }> {
  const text = await apiFetch<string>(API_BASE_URLS.ncbi, {
    api: 'ncbi',
    host: HOST,
    path: 'efetch.fcgi',
    query: { db: 'pubmed', id: pmid, rettype: 'abstract', retmode: 'text', ...commonQuery() },
    acceptJson: false,
  });
  return { pmid, abstract: text.trim() };
}

export async function searchPubmed(query: string, retmax = 20, sinceYear?: number): Promise<PubmedArticle[]> {
  const term = sinceYear ? `${query} AND ${sinceYear}:3000[dp]` : query;
  const search = await esearch('pubmed', term, retmax);
  const summaries = await esummary('pubmed', search.ids);
  return summaries.map((s) => ({
    pmid: s.uid,
    title: typeof s.title === 'string' ? s.title : '',
    abstract: '',
    authors: Array.isArray(s.authors)
      ? s.authors.map((a) => (typeof a === 'string' ? a : (a as { name?: string }).name ?? ''))
      : [],
    journal: typeof s.source === 'string' ? s.source : '',
    year: typeof s.pubdate === 'string' ? Number(s.pubdate.slice(0, 4)) || 0 : 0,
  }));
}
