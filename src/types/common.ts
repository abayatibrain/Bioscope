export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export interface Pagination {
  offset: number;
  limit: number;
  total?: number;
}

export type TaxonomyId = number;

export interface CrossRef {
  database: string;
  id: string;
  url?: string;
}
