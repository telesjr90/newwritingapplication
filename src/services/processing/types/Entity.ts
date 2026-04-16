export interface Entity {
  id: string;
  type: EntityType;
  name: string;
  mentions: EntityMention[];
  confidence: number;
  metadata: EntityMetadata;
}

export interface EntityMention {
  text: string;
  startIndex: number;
  endIndex: number;
  confidence: number;
}

export interface EntityMetadata {
  firstMention: number;
  lastMention: number;
  frequency: number;
  importance: number;
}

export enum EntityType {
  CHARACTER = 'character',
  LOCATION = 'location',
  TIME = 'time',
  EVENT = 'event',
  THEME = 'theme',
  OBJECT = 'object',
  OTHER = 'other',
}
