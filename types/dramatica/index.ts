// Core Dramatica Types
export interface DramaticaElement {
  id: string;
  name: string;
  description: string;
  type: 'dynamic' | 'static';
}

export interface Quad {
  id: string;
  elements: DramaticaElement[];
  relationships: QuadRelationship[];
}

export interface QuadRelationship {
  source: string;
  target: string;
  type: 'dynamic' | 'companion' | 'dependent' | 'component';
}

export interface Throughline {
  id: string;
  name: string;
  perspective: 'objective' | 'subjective';
  domain: string;
  concern: string;
  issue: string;
  problem: string;
  solution: string;
}

export interface StoryStructure {
  id: string;
  throughlines: Throughline[];
  quads: Quad[];
  acts: Act[];
}

export interface Act {
  id: string;
  name: string;
  signposts: Signpost[];
  journeys: Journey[];
}

export interface Signpost {
  id: string;
  type: string;
  element: DramaticaElement;
  description: string;
}

export interface Journey {
  id: string;
  from: Signpost;
  to: Signpost;
  catalyst: DramaticaElement;
}

// Analysis Types
export interface AnalysisResult {
  confidence: number;
  elements: AnalyzedElement[];
  relationships: AnalyzedRelationship[];
}

export interface AnalyzedElement {
  element: DramaticaElement;
  occurrences: number;
  context: string[];
  confidence: number;
}

export interface AnalyzedRelationship {
  source: DramaticaElement;
  target: DramaticaElement;
  strength: number;
  evidence: string[];
}

// Export all types
export * from './structure';
export * from './quad';
export * from './throughlines'; 