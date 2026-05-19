export type NcbiDatabase = 'pubmed' | 'gene' | 'protein' | 'nucleotide';

export interface ESearchResult {
  count: number;
  retmax: number;
  retstart: number;
  ids: string[];
  webEnv?: string;
  queryKey?: string;
}

export interface ESummaryRecord {
  uid: string;
  title?: string;
  authors?: string[];
  source?: string;
  pubdate?: string;
  [key: string]: unknown;
}

export interface PubmedArticle {
  pmid: string;
  title: string;
  abstract: string;
  authors: string[];
  journal: string;
  year: number;
  doi?: string;
}
