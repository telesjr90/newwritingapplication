
// Mock NLP Processor
export class NLPProcessor {
  client: any;
  constructor() {
    this.client = {
      analyzeEntities: jest.fn(),
      analyzeSyntax: jest.fn(),
      analyzeSentiment: jest.fn()
    };
  }
}

// Mock Analyzers
export class DomainElementDetector {
  detectElements = jest.fn();
}

export class NarrativeAnalyzer {
  analyzeNarrative = jest.fn();
}

export class MentalModelTracker {
  trackModel = jest.fn();
}

export class IndividualAnalyzer {
  analyzeIndividual = jest.fn();
}

export class RelationshipAnalyzer {
  analyzeRelationships = jest.fn();
}

export class GroupAnalyzer {
  analyzeGroup = jest.fn();
}

export class InfluenceAnalyzer {
  analyzeInfluence = jest.fn();
}

export class DomainRelationshipAnalyzer {
  analyzeRelationships = jest.fn();
}

export class DomainContextAnalyzer {
  analyzeContext = jest.fn();
}

export class DomainMetricsCalculator {
  calculateMetrics = jest.fn();
}

export class ThematicAnalyzer {
  analyzeThemes = jest.fn();
}

export class StructuralAnalyzer {
  analyzeStructure = jest.fn();
}

export class CharacterContextAnalyzer {
  analyzeContext = jest.fn();
}

export class BeliefSystemAnalyzer {
  analyzeBeliefs = jest.fn();
}

export class LearningPatternAnalyzer {
  analyzePatterns = jest.fn();
}

export class DecisionAnalyzer {
  analyzeDecisions = jest.fn();
}

export class EmotionAnalyzer {
  analyzeEmotions = jest.fn();
}

export class ConflictDetector {
  detectConflicts = jest.fn();
}

// Mock test data
export const mockDramaticaStructure = {
  throughlines: [],
  characters: [],
  themes: []
};

// Test file loader
export const loadTestFile = (filename: string): string => {
  return 'Mock file content for testing';
};
