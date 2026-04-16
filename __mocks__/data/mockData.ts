import { Character, NetworkData, NetworkLink } from '../types';

export const mockCharacters: Character[] = [
  {
    id: '1',
    name: 'Character A',
    description: 'Main protagonist',
    role: 'protagonist',
    type: 'main',
    traits: ['brave', 'loyal'],
    importance: 5,
    relationships: [
      {
        characterId: '2',
        type: 'mentor',
        strength: 0.8,
        description: 'Mentor relationship'
      },
      {
        characterId: '3',
        type: 'enemy',
        strength: 0.9,
        description: 'Sworn enemies'
      }
    ],
    attributes: {
      strength: 8,
      intelligence: 7,
      charisma: 9
    },
    arc: {
      startingPoint: 'Reluctant hero',
      endingPoint: 'Confident leader',
      progression: ['Call to action', 'First challenge', 'Major setback', 'Final victory']
    }
  },
  {
    id: '2',
    name: 'Character B',
    description: 'Supporting character',
    role: 'supporting',
    type: 'supporting',
    traits: ['wise', 'mysterious'],
    importance: 3,
    relationships: [
      {
        characterId: '1',
        type: 'mentor',
        strength: 0.8,
        description: 'Student relationship'
      },
      {
        characterId: '3',
        type: 'neutral',
        strength: 0.3,
        description: 'Distant acquaintances'
      }
    ],
    attributes: {
      strength: 5,
      intelligence: 9,
      charisma: 6
    },
    arc: {
      startingPoint: 'Distant advisor',
      endingPoint: 'Trusted mentor',
      progression: ['Initial meeting', 'Knowledge sharing', 'Personal sacrifice']
    }
  },
  {
    id: '3',
    name: 'Character C',
    description: 'Antagonist',
    role: 'antagonist',
    type: 'main',
    traits: ['cunning', 'ambitious'],
    importance: 4,
    relationships: [
      {
        characterId: '1',
        type: 'enemy',
        strength: 0.9,
        description: 'Sworn enemies'
      },
      {
        characterId: '2',
        type: 'neutral',
        strength: 0.3,
        description: 'Distant acquaintances'
      }
    ],
    attributes: {
      strength: 7,
      intelligence: 8,
      charisma: 8
    },
    arc: {
      startingPoint: 'Hidden threat',
      endingPoint: 'Defeated foe',
      progression: ['First appearance', 'Rising conflict', 'Major confrontation']
    }
  }
];

export const mockNetworkLinks: NetworkLink[] = [
  {
    source: '1',
    target: '2',
    type: 'mentor',
    strength: 0.8,
    description: 'Mentor relationship'
  },
  {
    source: '1',
    target: '3',
    type: 'enemy',
    strength: 0.9,
    description: 'Sworn enemies'
  },
  {
    source: '2',
    target: '3',
    type: 'neutral',
    strength: 0.3,
    description: 'Distant acquaintances'
  }
];

export const mockNetworkData: NetworkData = {
  nodes: mockCharacters,
  links: mockNetworkLinks
};
