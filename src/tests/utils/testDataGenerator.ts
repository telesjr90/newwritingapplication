import { Character, StoryStructure, TextAnalysis, Theme } from '../../types/text-analysis';

export const generateMockTextAnalysis = (overrides?: Partial<TextAnalysis>): TextAnalysis => ({
  id: 'test-analysis-1',
  text: 'Sample text for analysis',
  metrics: {
    readability: 80,
    sentiment: 0.6,
    complexity: 0.4,
    wordCount: 100,
    sentenceCount: 5,
    paragraphCount: 2,
  },
  entities: [
    { name: 'Character1', type: 'PERSON', mentions: 5 },
    { name: 'Location1', type: 'LOCATION', mentions: 2 },
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

export const generateMockStoryStructure = (overrides?: Partial<StoryStructure>): StoryStructure => ({
  id: 'test-structure-1',
  title: 'Test Story',
  acts: [
    {
      name: 'Act 1',
      scenes: [
        { name: 'Scene 1', description: 'Opening scene' },
        { name: 'Scene 2', description: 'Inciting incident' },
      ],
    },
    {
      name: 'Act 2',
      scenes: [
        { name: 'Scene 3', description: 'Rising action' },
        { name: 'Scene 4', description: 'Midpoint' },
      ],
    },
  ],
  createdAt: new Date().toISOString(),
  ...overrides,
});

export const generateMockCharacter = (overrides?: Partial<Character>): Character => ({
  id: 'test-character-1',
  name: 'Test Character',
  role: 'PROTAGONIST',
  traits: ['brave', 'intelligent'],
  relationships: [
    { characterId: 'test-character-2', type: 'ALLY', strength: 0.8 },
  ],
  arc: {
    startingState: 'naive',
    endingState: 'wise',
    progression: [
      { chapter: 1, state: 'naive' },
      { chapter: 5, state: 'learning' },
      { chapter: 10, state: 'wise' },
    ],
  },
  ...overrides,
});

export const generateMockTheme = (overrides?: Partial<Theme>): Theme => ({
  id: 'test-theme-1',
  name: 'Test Theme',
  description: 'A test theme for the story',
  strength: 0.7,
  occurrences: [
    { chapter: 1, strength: 0.5 },
    { chapter: 3, strength: 0.8 },
    { chapter: 5, strength: 0.7 },
  ],
  relatedThemes: [
    { themeId: 'test-theme-2', relationship: 'CONTRAST', strength: 0.6 },
  ],
  ...overrides,
});

export const generateMockTestData = () => ({
  textAnalysis: generateMockTextAnalysis(),
  storyStructure: generateMockStoryStructure(),
  character: generateMockCharacter(),
  theme: generateMockTheme(),
});
