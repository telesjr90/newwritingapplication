// Mock Dramatica structure
export const mockDramaticaStructure = {
  throughline: 'Main Character',
  signposts: ['Situation', 'Activity', 'Manipulation', 'Fixed Attitude'],
  elements: ['Knowledge', 'Thought', 'Ability', 'Desire'],
};

// Mock analyzer classes
export class StructuralPatternAnalyzer {
  analyze() {
    return { patterns: [], confidence: 0.8 };
  }
}

export class EmotionAnalyzer {
  loadEmotionLexicon() {
    return new Map();
  }

  defineEmotionPatterns() {
    return [];
  }

  analyze() {
    return { emotions: [], intensity: 0.7 };
  }
}

export class NarrativeAnalyzer {
  analyze() {
    return { elements: [], coherence: 0.9 };
  }
}

export class RelationshipPatternDetector {
  detect() {
    return { patterns: [], strength: 0.85 };
  }
}

export class DirectImpactAnalyzer {
  analyze() {
    return { impact: [], significance: 0.75 };
  }
}

export class IndividualAnalyzer {
  analyze() {
    return { traits: [], confidence: 0.8 };
  }
}

export class NLPProcessor {
  constructor() {
    // Mock constructor
  }

  analyze() {
    return { entities: [], sentiment: 0.5 };
  }
}

export class MentalModelTracker {
  track() {
    return { models: [], accuracy: 0.7 };
  }
}

export class DynamicFlowAnalyzer {
  analyze() {
    return { flow: [], dynamics: 0.6 };
  }
}

// Mock test utilities
export const loadTestFile = (filename: string): string => {
  return `Sample test content for ${filename}`;
};

// Mock Google Cloud Language
export class GoogleCloudLanguage {
  constructor(config: any) {
    // Mock constructor
  }

  analyze() {
    return Promise.resolve({
      entities: [],
      sentiment: { score: 0.5, magnitude: 0.3 },
    });
  }
}

// Mock Google Cloud Language API
export const LanguageServiceClient = jest.fn().mockImplementation(() => ({
  analyzeEntities: jest.fn().mockResolvedValue([
    {
      entities: [],
    },
  ]),
  analyzeSentiment: jest.fn().mockResolvedValue([
    {
      documentSentiment: {
        score: 0,
        magnitude: 0,
      },
    },
  ]),
  analyzeSyntax: jest.fn().mockResolvedValue([
    {
      tokens: [],
    },
  ]),
}));

// Mock Dialogflow API
export const SessionsClient = jest.fn().mockImplementation(() => ({
  projectPath: jest.fn(),
  sessionPath: jest.fn(),
  detectIntent: jest.fn().mockResolvedValue([
    {
      queryResult: {
        fulfillmentText: 'Mock response',
        intent: {
          displayName: 'mock.intent',
          confidence: 1,
        },
      },
    },
  ]),
}));

// Mock other external services as needed
export const mockExternalService = {
  initialize: jest.fn(),
  process: jest.fn().mockResolvedValue({ result: 'success' }),
  cleanup: jest.fn(),
};
