import { Character, NetworkData, Relationship } from '@/utils/types';

export const createTestCharacter = (overrides: Partial<Character> = {}): Character => ({
  id: 'test-id',
  name: 'Test Character',
  role: 'protagonist',
  type: 'dynamic',
  arc: 'growth',
  relationships: [],
  attributes: {
    strength: 'determination',
    weakness: 'impulsiveness',
    motivation: 'seeking justice',
    conflict: 'internal struggle'
  },
  ...overrides
});

export const createTestRelationship = (overrides: Partial<Relationship> = {}): Relationship => ({
  id: 'test-relationship',
  source: 'character1',
  target: 'character2',
  type: 'ally',
  strength: 'strong',
  dynamics: 'supportive',
  ...overrides
});

export const createTestNetworkData = (overrides: Partial<NetworkData> = {}): NetworkData => ({
  nodes: [createTestCharacter()],
  links: [createTestRelationship()],
  ...overrides
});

export const createTestContext = () => ({
  characters: [createTestCharacter()],
  relationships: [createTestRelationship()],
  networkData: createTestNetworkData()
});

export const createTestBeliefs = () => ({
  core: ['justice', 'honor'],
  personal: ['self-reliance', 'compassion'],
  world: ['people are inherently good', 'actions have consequences']
});

export const mockAnalysisResult = {
  themes: ['redemption', 'sacrifice'],
  patterns: ['hero\'s journey', 'internal conflict'],
  insights: ['character growth', 'relationship development']
};
