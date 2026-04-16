import { BaseAnalysisResult } from '@/types/analysis/core';

export interface TextAnalysis extends BaseAnalysisResult {
  id: string;
  text: string;
  metrics: {
    readability: number;
    sentiment: number;
    complexity: number;
    wordCount: number;
    sentenceCount: number;
    paragraphCount: number;
  };
  entities: Array<{
    name: string;
    type: string;
    mentions: number;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface StoryStructure {
  id: string;
  title: string;
  acts: Array<{
    name: string;
    scenes: Array<{
      name: string;
      description: string;
    }>;
  }>;
  createdAt: string;
}

export interface Character {
  id: string;
  name: string;
  role: string;
  traits: string[];
  relationships: Array<{
    characterId: string;
    type: string;
    strength: number;
  }>;
  arc: {
    startingState: string;
    endingState: string;
    progression: Array<{
      chapter: number;
      state: string;
    }>;
  };
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  strength: number;
  occurrences: Array<{
    chapter: number;
    strength: number;
  }>;
  relatedThemes: Array<{
    themeId: string;
    relationship: string;
    strength: number;
  }>;
}

export interface TextAnalysisMetrics {
  readability: number;
  engagement: number;
  clarity: number;
  coherence: number;
  paragraphCount?: number;
  averageWordLength?: number;
  averageSentenceLength?: number;
  readabilityScore?: number;
}
