import { Entity } from '@/services/processing/types/Entity';

export interface ProcessedChunk {
  wordCount: number;
  sentenceCount: number;
  entities: Entity[];
  themes: string[];
  sentiment: number;
  text: string;
  metadata: ProcessingMetadata;
}

export interface ProcessedText {
  totalWordCount: number;
  totalSentenceCount: number;
  entities: Entity[];
  themes: string[];
  averageSentiment: number;
  metadata: ProcessingMetadata;
}

export interface ProcessingMetadata {
  processingTime: number;
  confidence: number;
  chunkCount?: number;
}

export interface ProcessingOptions {
  maxChunkSize: number;
  contextWindow: number;
  overlapSize: number;
  parallelProcessing: boolean;
  maxWorkers: number;
}
