import type { CrossRef, TaxonomyId } from './common.js';

export interface UniProtEntry {
  accession: string;
  id: string;
  proteinName: string;
  geneNames: string[];
  organism: { taxonomyId: TaxonomyId; scientificName: string };
  sequence: { length: number; checksum: string; value?: string };
  features: UniProtFeature[];
  crossRefs: CrossRef[];
}

export interface UniProtFeature {
  type: string;
  description?: string;
  begin: number;
  end: number;
}

export interface UniProtSearchResult {
  entries: UniProtEntry[];
  total: number;
}
