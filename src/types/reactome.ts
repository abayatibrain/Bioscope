export interface ReactomePathway {
  stId: string;
  displayName: string;
  speciesName: string;
  isInDisease?: boolean;
  hasDiagram?: boolean;
}

export interface ReactomeEvent {
  stId: string;
  displayName: string;
  schemaClass: string;
}

export interface ReactomeParticipant {
  stId: string;
  displayName: string;
  schemaClass: string;
  uniprotId?: string;
}
