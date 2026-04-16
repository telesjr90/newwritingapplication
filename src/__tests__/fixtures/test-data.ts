import type {
  Character,
  Relationship,
  RelationType,
} from '../../types/character';

import type {
  AnalysisMetadata,
  AnalysisResult,
  NarrativeAnalysis,
  PlotPoint,
  TextAnalysis,
  ThematicElement,
  Theme,
} from '../../types/dramatica';

// Test configuration
export const testConfig = {
  api: {
    baseUrl: 'http://localhost:3000',
    timeout: 5000,
    mockDelay: 100,
  },
  auth: {
    mockUser: {
      id: 'test-user-1',
      email: 'test@example.com',
      name: 'Test User',
    },
    mockToken: 'mock-jwt-token',
  },
  narrative: {
    maxCharacters: 10,
    maxPlotPoints: 20,
    defaultSceneName: 'Scene 1',
  },
  performance: {
    sampleRate: 1,
    thresholds: {
      apiLatency: 100,
      renderTime: 50,
      memoryUsage: 1000000,
    },
  },
};

// Mock user data
export const mockUser = {
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  preferences: {
    theme: 'light',
    notifications: true,
  },
};

// Mock project data
export const mockProject = {
  id: '1',
  title: 'Test Project',
  description: 'A test project',
  createdAt: '2024-01-25T00:00:00.000Z',
  updatedAt: '2024-01-25T00:00:00.000Z',
  userId: '1',
};

// Mock analysis data
export const mockAnalysis = {
  id: '1',
  projectId: '1',
  type: 'character',
  status: 'completed',
  results: {
    characters: [
      { name: 'Character 1', role: 'protagonist' },
      { name: 'Character 2', role: 'antagonist' },
    ],
    relationships: [
      { source: 'Character 1', target: 'Character 2', type: 'conflict' },
    ],
  },
};

// Mock theme data
export const mockTheme: Theme = {
  name: 'Test Theme',
  weight: 0.8,
  sentiment: 0.5,
  category: 'central',
};

// Mock error responses
export const mockErrors = {
  network: new Error('Network error'),
  validation: new Error('Validation error'),
  auth: new Error('Authentication error'),
};

// Mock API responses
export const mockApiResponses = {
  success: { status: 'success', data: {} },
  error: { status: 'error', message: 'API error' },
  loading: { status: 'loading' },
};

// Mock data generators
export const generateMockCharacter = (id: string): Character => ({
  id,
  name: `Character ${id}`,
  attributes: new Map(),
  relationships: [],
  traits: [],
  dialoguePatterns: [],
  behavioralPatterns: [],
  arc: {
    stages: [
      {
        name: 'Initial Stage',
        description: 'Starting point',
        startTimestamp: Date.now(),
        endTimestamp: Date.now() + 1000,
        goals: ['Goal 1'],
        obstacles: ['Obstacle 1'],
      },
    ],
    currentStage: 0,
    completionPercentage: 0,
  },
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

export const generateMockRelationship = (
  targetId: string,
  type: RelationType = 'friend',
  strength: number = Math.random()
): Relationship => ({
  targetId,
  type,
  strength,
  attributes: new Map(),
  interactions: [],
  evolution: {
    stages: [
      {
        timestamp: Date.now(),
        strength: strength,
        description: `Initial relationship with ${targetId}`,
      },
    ],
    trend: 'stable',
  },
  conflicts: [],
});

export const generateMockTheme = (id: string): ThematicElement => ({
  name: `Theme ${id}`,
  variations: [`Variation 1 of ${id}`, `Variation 2 of ${id}`],
  confidence: 0.8,
  contexts: [`Context 1 of ${id}`],
  relatedCharacterIds: [],
  throughlines: [],
  type: 'central',
  impact: 0.7,
});

export const generateMockPlotPoint = (id: string): PlotPoint => ({
  type: 'inciting_incident',
  description: `Plot point ${id}`,
  act: 1,
  confidence: 0.9,
});

export const generateMockTextAnalysis = (): TextAnalysis => ({
  wordCount: Math.floor(Math.random() * 1000) + 100,
  sentenceCount: Math.floor(Math.random() * 50) + 10,
  paragraphCount: Math.floor(Math.random() * 20) + 1,
  readability: {
    fleschKincaid: Math.random() * 100,
    gunningFog: Math.random() * 20,
    smog: Math.random() * 20,
  },
  sentiment: {
    score: Math.random() * 2 - 1,
    magnitude: Math.random(),
  },
  entities: [],
  keywords: [],
});

export const generateMockNarrativeAnalysis = (
  characterCount: number = 3
): NarrativeAnalysis => {
  const characters = Array.from({ length: characterCount }, (_, i) =>
    generateMockCharacter(`char${i + 1}`)
  );

  return {
    characters,
    themes: [generateMockTheme('theme1'), generateMockTheme('theme2')],
    plotPoints: [
      generateMockPlotPoint('plot1'),
      generateMockPlotPoint('plot2'),
    ],
    structure: {
      acts: [],
      throughlines: [],
      plotPoints: [],
      dramaticElements: [],
      analysis: {
        pacing: 0.7,
        tension: 0.8,
        coherence: 0.9,
        thematicStrength: 0.85,
      },
    },
  };
};

export const generateMockMetadata = (): AnalysisMetadata => ({
  processingTime: 1000,
  textLength: 5000,
  characterCount: 3,
  relationshipCount: 2,
  averageSentiment: 0.5,
  averageStrength: 0.7,
  sentimentVariance: 0.1,
  strengthVariance: 0.2,
  relationshipTypes: {},
  timestamp: Date.now(),
});

export const generateMockAnalysisResponse = (
  characterCount: number = 3
): AnalysisResult => ({
  analysis: {
    characters: Array.from({ length: characterCount }, (_, i) =>
      generateMockCharacter(`char${i + 1}`)
    ),
    relationships: [],
    structure: {
      acts: [],
      throughlines: [],
      plotPoints: [],
      dramaticElements: [],
      analysis: {
        pacing: 0.7,
        tension: 0.8,
        coherence: 0.9,
        thematicStrength: 0.85,
      },
    },
    themes: [generateMockTheme('theme1'), generateMockTheme('theme2')],
    metadata: {
      timestamp: new Date().toISOString(),
      analyzerVersion: '1.0.0',
      processingTime: 1000,
      confidence: 0.9,
    },
    centrality: {
      degree: { in: 0, out: 0, total: 0 },
      betweenness: { value: 0, normalized: 0, percentile: 0 },
      closeness: { value: 0, normalized: 0, percentile: 0 },
      eigenvector: { value: 0, normalized: 0, percentile: 0 },
      pagerank: { value: 0, normalized: 0, percentile: 0 },
      clustering: { local: 0, global: 0 },
    },
  },
  progress: {
    stage: 'finalizing',
    progress: 100,
    estimatedTimeRemaining: 0,
  },
});
