export interface EnsemblLookup {
  id: string;
  display_name?: string;
  biotype?: string;
  species: string;
  description?: string;
  seq_region_name?: string;
  start?: number;
  end?: number;
  strand?: 1 | -1;
}

export interface EnsemblSequence {
  id: string;
  seq: string;
  molecule: 'dna' | 'cdna' | 'protein';
}

export interface EnsemblHomology {
  source: EnsemblLookup;
  target: EnsemblLookup;
  type: 'ortholog_one2one' | 'ortholog_one2many' | 'within_species_paralog' | string;
  taxonomy_level: string;
  perc_id: number;
}
