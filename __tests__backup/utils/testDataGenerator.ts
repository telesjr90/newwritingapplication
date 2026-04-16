import { faker } from '@faker-js/faker';
import type {
  BehaviorPattern,
  Character,
  CharacterArc,
  CharacterTrait,
  Conflict,
  DialogueContext,
  DialoguePattern,
  Interaction,
  Relationship,
  RelationshipEvolution,
  RelationType,
  SceneContext,
  SpeakingStyle,
  TextEvidence,
  TraitDevelopment,
} from '../../types/character';
import type {
  AnalyzedRelationship,
  CentralityMetrics,
  DetectedCharacter,
  DramaticaAnalysis,
  DramaticElement,
  PlotPoint,
  StoryStructure,
  ThematicElement,
  Theme,
  Throughline,
} from '../../types/dramatica';

// ============================================================================
// Test Configuration
// ============================================================================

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

// ============================================================================
// Mock User Data
// ============================================================================

export const mockUser = {
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  preferences: {
    theme: 'light',
    notifications: true,
  },
};

// ============================================================================
// Mock Project Data
// ============================================================================

export const mockProject = {
  id: '1',
  title: 'Test Project',
  description: 'A test project',
  createdAt: '2024-01-25T00:00:00.000Z',
  updatedAt: '2024-01-25T00:00:00.000Z',
  userId: '1',
};

// ============================================================================
// Character Generation
// ============================================================================

export function createMockCharacter(overrides?: Partial<Character>): Character {
  const attributes = new Map<string, any>();
  attributes.set('age', faker.number.int({ min: 18, max: 80 }));
  attributes.set('gender', faker.person.gender());
  attributes.set('occupation', faker.person.jobTitle());

  return {
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    attributes,
    relationships: [],
    traits: createMockCharacterTraits(),
    dialoguePatterns: createMockDialoguePatterns(),
    behavioralPatterns: createMockBehaviorPatterns(),
    arc: createMockCharacterArc(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  };
}

function createMockCharacterTraits(): CharacterTrait[] {
  return Array.from({ length: 3 }, () => ({
    name: faker.word.adjective(),
    value: faker.number.float({ min: 0, max: 1 }),
    evidence: createMockTextEvidence(),
    development: createMockTraitDevelopment(),
    context: createMockSceneContexts(),
  }));
}

function createMockTextEvidence(): TextEvidence[] {
  return Array.from({ length: 2 }, () => ({
    text: faker.lorem.sentence(),
    sourceId: faker.string.uuid(),
    location: {
      start: faker.number.int({ min: 0, max: 100 }),
      end: faker.number.int({ min: 101, max: 200 }),
    },
    confidence: faker.number.float({ min: 0.7, max: 1 }),
  }));
}

function createMockTraitDevelopment(): TraitDevelopment {
  return {
    startValue: faker.number.float({ min: 0, max: 0.5 }),
    endValue: faker.number.float({ min: 0.5, max: 1 }),
    milestones: Array.from({ length: 3 }, () => ({
      value: faker.number.float({ min: 0, max: 1 }),
      timestamp: Date.now(),
      sceneId: faker.string.uuid(),
      description: faker.lorem.sentence(),
    })),
  };
}

function createMockSceneContexts(): SceneContext[] {
  return Array.from({ length: 2 }, () => ({
    sceneId: faker.string.uuid(),
    timestamp: Date.now(),
    importance: faker.number.float({ min: 0, max: 1 }),
    summary: faker.lorem.paragraph(),
  }));
}

function createMockDialoguePatterns(): DialoguePattern[] {
  return Array.from({ length: 2 }, () => ({
    pattern: faker.lorem.sentence(),
    frequency: faker.number.float({ min: 0, max: 1 }),
    context: createMockDialogueContext(),
    style: createMockSpeakingStyle(),
    relationships: Array.from({ length: 2 }, () => faker.string.uuid()),
  }));
}

function createMockDialogueContext(): DialogueContext {
  return {
    mood: faker.word.adjective(),
    setting: faker.location.streetAddress(),
    participants: Array.from({ length: 2 }, () => faker.string.uuid()),
    topic: faker.lorem.words(3),
  };
}

function createMockSpeakingStyle(): SpeakingStyle {
  return {
    formality: faker.number.float({ min: 0, max: 1 }),
    emotionality: faker.number.float({ min: 0, max: 1 }),
    vocabulary: Array.from({ length: 5 }, () => faker.word.sample()),
    commonPhrases: Array.from({ length: 3 }, () => faker.lorem.sentence()),
  };
}

function createMockBehaviorPatterns(): BehaviorPattern[] {
  return Array.from({ length: 2 }, () => ({
    name: faker.lorem.words(2),
    frequency: faker.number.float({ min: 0, max: 1 }),
    triggers: Array.from({ length: 3 }, () => faker.lorem.words(2)),
    consequences: Array.from({ length: 3 }, () => faker.lorem.sentence()),
    consistency: faker.number.float({ min: 0, max: 1 }),
  }));
}

function createMockCharacterArc(): CharacterArc {
  return {
    stages: Array.from({ length: 3 }, () => ({
      name: faker.lorem.words(2),
      description: faker.lorem.paragraph(),
      startTimestamp: Date.now(),
      endTimestamp: Date.now() + 86400000,
      goals: Array.from({ length: 2 }, () => faker.lorem.sentence()),
      obstacles: Array.from({ length: 2 }, () => faker.lorem.sentence()),
    })),
    currentStage: 0,
    completionPercentage: faker.number.float({ min: 0, max: 100 }),
  };
}

export function createMockCharacterNetwork(count: number): Character[] {
  const characters: Character[] = [];

  for (let i = 0; i < count; i++) {
    characters.push(createMockCharacter());
  }

  // Add relationships between characters
  characters.forEach((char, i) => {
    const relationships = [];
    const numRelationships = faker.number.int({ min: 1, max: 3 });

    for (let j = 0; j < numRelationships; j++) {
      const targetIndex = (i + j + 1) % count;
      relationships.push(createMockRelationship(characters[targetIndex].id));
    }

    char.relationships = relationships;
  });

  return characters;
}

function createMockRelationship(targetId: string): Relationship {
  const attributes = new Map<string, any>();
  attributes.set('trust', faker.number.float({ min: 0, max: 1 }));
  attributes.set('conflict', faker.number.float({ min: 0, max: 1 }));

  return {
    targetId,
    type: faker.helpers.arrayElement([
      'friend',
      'enemy',
      'family',
      'colleague',
      'romantic',
      'mentor',
      'rival',
    ] as RelationType[]),
    strength: faker.number.float({ min: 0, max: 1 }),
    attributes,
    interactions: createMockInteractions(),
    evolution: createMockRelationshipEvolution(),
    conflicts: createMockConflicts(),
  };
}

function createMockInteractions(): Interaction[] {
  return Array.from({ length: 3 }, () => ({
    timestamp: Date.now(),
    sceneId: faker.string.uuid(),
    type: faker.helpers.arrayElement([
      'conversation',
      'conflict',
      'cooperation',
    ]),
    description: faker.lorem.sentence(),
    sentiment: faker.number.float({ min: -1, max: 1 }),
    impact: faker.number.float({ min: 0, max: 1 }),
  }));
}

function createMockRelationshipEvolution(): RelationshipEvolution {
  return {
    stages: Array.from({ length: 3 }, () => ({
      timestamp: Date.now(),
      strength: faker.number.float({ min: 0, max: 1 }),
      description: faker.lorem.sentence(),
      catalystEvent: faker.datatype.boolean()
        ? faker.lorem.sentence()
        : undefined,
    })),
    trend: faker.helpers.arrayElement([
      'improving',
      'deteriorating',
      'stable',
      'fluctuating',
    ]),
  };
}

function createMockConflicts(): Conflict[] {
  return Array.from({ length: 2 }, () => ({
    id: faker.string.uuid(),
    type: faker.helpers.arrayElement([
      'personal',
      'professional',
      'ideological',
    ]),
    description: faker.lorem.paragraph(),
    intensity: faker.number.float({ min: 0, max: 1 }),
    resolution: faker.datatype.boolean()
      ? {
          resolved: true,
          description: faker.lorem.sentence(),
          impact: faker.number.float({ min: 0, max: 1 }),
        }
      : undefined,
  }));
}

// ============================================================================
// Theme Generation
// ============================================================================

export const createTestTheme = (overrides?: Partial<Theme>): Theme => ({
  id: faker.string.uuid(),
  name: faker.lorem.words(2),
  weight: faker.number.float({ min: 0, max: 1 }),
  sentiment: faker.number.float({ min: -1, max: 1 }),
  category: faker.helpers.arrayElement(['central', 'supporting', 'background']),
  ...overrides,
});

// ============================================================================
// Analysis Generation
// ============================================================================

export const mockAnalysisResult = (
  overrides?: Partial<DramaticaAnalysis>
): DramaticaAnalysis => ({
  characters: Array.from({ length: 3 }, () => createMockDetectedCharacter()),
  relationships: Array.from({ length: 3 }, () =>
    createMockAnalyzedRelationship()
  ),
  structure: createMockStoryStructure(),
  themes: Array.from({ length: 3 }, () => createMockThematicElement()),
  metadata: {
    timestamp: new Date().toISOString(),
    analyzerVersion: '1.0.0',
    processingTime: faker.number.int({ min: 50, max: 500 }),
    confidence: faker.number.float({ min: 0.7, max: 1 }),
  },
  centrality: createMockCentralityMetrics(),
  ...overrides,
});

function createMockDetectedCharacter(): DetectedCharacter {
  return {
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    mentions: Array.from({ length: 3 }, () => ({
      text: faker.lorem.sentence(),
      startIndex: faker.number.int({ min: 0, max: 100 }),
      endIndex: faker.number.int({ min: 101, max: 200 }),
      confidence: faker.number.float({ min: 0.7, max: 1 }),
      context: faker.lorem.paragraph(),
    })),
    confidence: faker.number.float({ min: 0.7, max: 1 }),
    traits: Array.from({ length: 2 }, () => ({
      name: faker.word.adjective(),
      confidence: faker.number.float({ min: 0.7, max: 1 }),
      sentiment: faker.number.float({ min: -1, max: 1 }),
      source: faker.helpers.arrayElement(['action', 'dialogue', 'description']),
    })),
    archetype: faker.helpers.arrayElement([
      'Protagonist',
      'Antagonist',
      'Mentor',
      'Ally',
    ]),
  };
}

function createMockAnalyzedRelationship(): AnalyzedRelationship {
  return {
    id: faker.string.uuid(),
    character1Id: faker.string.uuid(),
    character2Id: faker.string.uuid(),
    type: faker.helpers.arrayElement(['friend', 'enemy', 'mentor', 'student']),
    strength: faker.number.float({ min: 0, max: 1 }),
    interactions: Array.from({ length: 3 }, () => ({
      scene: faker.number.int({ min: 1, max: 10 }),
      description: faker.lorem.sentence(),
      type: faker.helpers.arrayElement(['dialogue', 'action', 'conflict']),
      sentiment: faker.number.float({ min: -1, max: 1 }),
    })),
    development: {
      arc: faker.helpers.arrayElement([
        'strengthening',
        'weakening',
        'complex',
      ]),
      stages: Array.from({ length: 3 }, () => ({
        scene: faker.number.int({ min: 1, max: 10 }),
        description: faker.lorem.sentence(),
        type: faker.helpers.arrayElement(['positive', 'negative', 'neutral']),
      })),
      tension: faker.number.float({ min: 0, max: 1 }),
      resolution: faker.datatype.boolean() ? faker.lorem.sentence() : null,
    },
    themes: Array.from({ length: 2 }, () => ({
      name: faker.lorem.words(2),
      strength: faker.number.float({ min: 0, max: 1 }),
    })),
    confidence: faker.number.float({ min: 0.7, max: 1 }),
  };
}

function createMockStoryStructure(): StoryStructure {
  return {
    acts: Array.from({ length: 3 }, () => ({
      name: faker.lorem.words(2),
      scenes: Array.from({ length: 3 }, () => ({
        summary: faker.lorem.paragraph(),
        characters: Array.from({ length: 3 }, () => faker.string.uuid()),
        location: faker.location.streetAddress(),
        timeframe: faker.date.recent().toISOString(),
        significance: faker.number.float({ min: 0, max: 1 }),
        themes: Array.from({ length: 2 }, () => faker.lorem.words(2)),
      })),
      themes: Array.from({ length: 3 }, () => faker.lorem.words(2)),
      plotPoints: Array.from({ length: 3 }, () => createMockPlotPoint()),
      throughlines: Array.from({ length: 2 }, () => createMockThroughline()),
    })),
    throughlines: Array.from({ length: 3 }, () => createMockThroughline()),
    plotPoints: Array.from({ length: 5 }, () => createMockPlotPoint()),
    dramaticElements: Array.from({ length: 3 }, () =>
      createMockDramaticElement()
    ),
    analysis: {
      pacing: faker.number.float({ min: 0, max: 1 }),
      tension: faker.number.float({ min: 0, max: 1 }),
      coherence: faker.number.float({ min: 0, max: 1 }),
      thematicStrength: faker.number.float({ min: 0, max: 1 }),
    },
  };
}

function createMockPlotPoint(): PlotPoint {
  return {
    type: faker.helpers.arrayElement([
      'setup',
      'inciting_incident',
      'rising_action',
      'climax',
      'resolution',
    ]),
    description: faker.lorem.paragraph(),
    act: faker.number.int({ min: 1, max: 3 }),
    confidence: faker.number.float({ min: 0.7, max: 1 }),
  };
}

function createMockThroughline(): Throughline {
  return {
    type: faker.helpers.arrayElement([
      'character',
      'plot',
      'theme',
      'relationship',
    ]),
    description: faker.lorem.paragraph(),
    act: faker.number.int({ min: 1, max: 3 }),
    confidence: faker.number.float({ min: 0.7, max: 1 }),
    category: faker.helpers.arrayElement([
      'main',
      'influence',
      'subplot',
      'theme',
    ]),
    impact: faker.number.float({ min: 0, max: 1 }),
  };
}

function createMockDramaticElement(): DramaticElement {
  return {
    type: faker.helpers.arrayElement([
      'goal',
      'requirement',
      'consequence',
      'cost',
      'dividend',
      'prerequisite',
    ]),
    description: faker.lorem.paragraph(),
    confidence: faker.number.float({ min: 0.7, max: 1 }),
    context: Array.from({ length: 2 }, () => faker.lorem.sentence()),
  };
}

function createMockThematicElement(): ThematicElement {
  return {
    name: faker.lorem.words(2),
    variations: Array.from({ length: 3 }, () => faker.lorem.words(2)),
    confidence: faker.number.float({ min: 0.7, max: 1 }),
    contexts: Array.from({ length: 2 }, () => faker.lorem.sentence()),
    relatedCharacterIds: Array.from({ length: 2 }, () => faker.string.uuid()),
    throughlines: Array.from({ length: 2 }, () => faker.lorem.words(2)),
    type: faker.helpers.arrayElement(['central', 'supporting', 'background']),
    impact: faker.number.float({ min: 0, max: 1 }),
  };
}

function createMockCentralityMetrics(): CentralityMetrics {
  return {
    degree: {
      in: faker.number.int({ min: 0, max: 10 }),
      out: faker.number.int({ min: 0, max: 10 }),
      total: faker.number.int({ min: 0, max: 20 }),
    },
    betweenness: {
      value: faker.number.float({ min: 0, max: 1 }),
      normalized: faker.number.float({ min: 0, max: 1 }),
      percentile: faker.number.float({ min: 0, max: 100 }),
    },
    closeness: {
      value: faker.number.float({ min: 0, max: 1 }),
      normalized: faker.number.float({ min: 0, max: 1 }),
      percentile: faker.number.float({ min: 0, max: 100 }),
    },
    eigenvector: {
      value: faker.number.float({ min: 0, max: 1 }),
      normalized: faker.number.float({ min: 0, max: 1 }),
      percentile: faker.number.float({ min: 0, max: 100 }),
    },
    pagerank: {
      value: faker.number.float({ min: 0, max: 1 }),
      normalized: faker.number.float({ min: 0, max: 1 }),
      percentile: faker.number.float({ min: 0, max: 100 }),
    },
    clustering: {
      local: faker.number.float({ min: 0, max: 1 }),
      global: faker.number.float({ min: 0, max: 1 }),
    },
  };
}

// ============================================================================
// API Response Generation
// ============================================================================

export const mockApiResponses = {
  success: { status: 'success', data: {} },
  error: { status: 'error', message: 'API error' },
  loading: { status: 'loading' },
};
