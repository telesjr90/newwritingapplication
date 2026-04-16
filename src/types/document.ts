export type ExportFormat = 'pdf' | 'docx';

export interface ExportOptions {
  includeCharacters?: boolean;
  includeThroughlines?: boolean;
  includeMetadata?: boolean;
  template?: string;
}

export interface DocumentSection {
  title: string;
  content: string;
  level: number;
}

export interface DocumentMetadata {
  title: string;
  author?: string;
  createdDate: string;
  lastModified: string;
  version?: string;
}
