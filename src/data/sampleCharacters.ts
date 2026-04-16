import { Character, RelationType } from '../types/character';

export const sampleCharacters: Character[] = [
  {
    id: '1',
    name: 'Harry Potter',
    attributes: new Map([
      ['role', 'protagonist'],
      ['house', 'Gryffindor'],
      ['age', '11-17'],
    ]),
    relationships: [
      {
        targetId: '2',
        type: 'friend' as RelationType,
        strength: 0.9,
        attributes: new Map([['duration', 'since first year']]),
        interactions: [
          {
            timestamp: Date.now(),
            sceneId: 'train-first-meeting',
            type: 'first-meeting',
            description: 'Met on Hogwarts Express',
            sentiment: 0.8,
            impact: 0.9,
          },
        ],
        evolution: {
          stages: [
            {
              timestamp: Date.now(),
              strength: 0.9,
              description: 'Best friends',
            },
          ],
          trend: 'improving',
        },
        conflicts: [],
      },
    ],
    traits: [
      {
        name: 'Bravery',
        value: 0.9,
        evidence: [
          {
            text: 'Faced Voldemort in the forbidden forest',
            sourceId: 'deathly-hallows',
            location: { start: 0, end: 100 },
            confidence: 0.95,
          },
        ],
        development: {
          startValue: 0.7,
          endValue: 0.9,
          milestones: [],
        },
        context: [],
      },
    ],
    dialoguePatterns: [],
    behavioralPatterns: [
      {
        name: 'Saving people',
        frequency: 0.8,
        triggers: ['others in danger', 'injustice'],
        consequences: ['puts himself at risk', 'inspires others'],
        consistency: 0.9,
      },
    ],
    arc: {
      stages: [
        {
          name: 'The Boy Who Lived',
          description: 'Discovers he is a wizard',
          startTimestamp: Date.now(),
          endTimestamp: Date.now(),
          goals: ['Learn about magic', 'Make friends'],
          obstacles: ['Dursleys', 'Fame', 'Voldemort'],
        },
      ],
      currentStage: 0,
      completionPercentage: 0.1,
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: '2',
    name: 'Ron Weasley',
    attributes: new Map([
      ['role', 'supporting'],
      ['house', 'Gryffindor'],
      ['age', '11-17'],
    ]),
    relationships: [
      {
        targetId: '1',
        type: 'friend' as RelationType,
        strength: 0.9,
        attributes: new Map([['duration', 'since first year']]),
        interactions: [],
        evolution: {
          stages: [],
          trend: 'stable',
        },
        conflicts: [
          {
            id: 'goblet-jealousy',
            type: 'jealousy',
            description: "Jealous of Harry's fame during Triwizard Tournament",
            intensity: 0.7,
            resolution: {
              resolved: true,
              description: 'Realized his mistake and reconciled',
              impact: 0.8,
            },
          },
        ],
      },
    ],
    traits: [
      {
        name: 'Loyalty',
        value: 0.85,
        evidence: [],
        development: {
          startValue: 0.7,
          endValue: 0.85,
          milestones: [],
        },
        context: [],
      },
    ],
    dialoguePatterns: [],
    behavioralPatterns: [],
    arc: {
      stages: [],
      currentStage: 0,
      completionPercentage: 0,
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

// Function to initialize the database with sample data
export async function initializeSampleData() {
  const { characterService } = await import('../services/characterService');

  for (const character of sampleCharacters) {
    try {
      await characterService.createCharacter(character);
    } catch (error) {
      console.error(`Failed to create character ${character.name}:`, error);
    }
  }
}
