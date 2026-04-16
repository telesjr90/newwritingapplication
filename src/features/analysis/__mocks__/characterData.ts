import {
  AnalysisStatus,
  AnalysisType,
  CharacterAnalysisResult,
} from '@/features/analysis/__mocks__/types';

export const mockCharacterData: CharacterAnalysisResult = {
  id: 'analysis-1',
  type: AnalysisType.Character,
  status: AnalysisStatus.Completed,
  createdAt: '2024-01-25T12:00:00Z',
  updatedAt: '2024-01-25T12:05:00Z',
  metadata: {},
  characters: [
    {
      id: 'char1',
      name: 'Harry Potter',
      role: 'Protagonist',
      background: 'The boy who lived, marked by Voldemort as an infant',
      traits: ['brave', 'loyal', 'determined'],
      goals: ['defeat Voldemort', 'protect friends'],
      conflicts: [
        'internal struggle with destiny',
        'external conflict with dark forces',
      ],
    },
    {
      id: 'char2',
      name: 'Hermione Granger',
      role: 'Supporting Protagonist',
      background: 'Brilliant muggle-born witch, best friend of Harry Potter',
      traits: ['intelligent', 'resourceful', 'determined'],
      goals: ['academic excellence', 'fight for equality'],
      conflicts: [
        'prejudice against muggle-borns',
        'balancing academics and adventure',
      ],
    },
    {
      id: 'char3',
      name: 'Ron Weasley',
      role: 'Supporting Protagonist',
      background: 'Pure-blood wizard from the Weasley family',
      traits: ['loyal', 'humorous', 'insecure'],
      goals: ['support Harry', 'prove himself'],
      conflicts: ['living in shadows', 'family expectations'],
    },
  ],
  relationships: [
    {
      id: 'rel1',
      source: 'char1',
      target: 'char2',
      type: 'friendship',
      strength: 0.9,
      dynamics: ['mutual respect', 'protective'],
    },
    {
      id: 'rel2',
      source: 'char1',
      target: 'char3',
      type: 'friendship',
      strength: 0.9,
      dynamics: ['loyalty', 'brotherhood'],
    },
    {
      id: 'rel3',
      source: 'char2',
      target: 'char3',
      type: 'friendship',
      strength: 0.85,
      dynamics: ['romantic tension', 'intellectual differences'],
    },
  ],
  arcs: [
    {
      characterId: 'char1',
      type: 'character development',
      points: [
        { chapter: 1, value: 0.2, event: 'Discovers he is a wizard' },
        { chapter: 4, value: 0.4, event: 'Faces challenges in school' },
        { chapter: 7, value: 0.6, event: 'Confronts Voldemort' },
        { chapter: 10, value: 0.8, event: 'Accepts his destiny' },
      ],
    },
    {
      characterId: 'char2',
      type: 'character development',
      points: [
        { chapter: 1, value: 0.3, event: 'Enters Hogwarts' },
        { chapter: 4, value: 0.5, event: 'Forms SPEW' },
        { chapter: 7, value: 0.7, event: 'Helps in the quest' },
        { chapter: 10, value: 0.9, event: 'Masters advanced magic' },
      ],
    },
    {
      characterId: 'char3',
      type: 'character development',
      points: [
        { chapter: 1, value: 0.2, event: 'Befriends Harry' },
        { chapter: 4, value: 0.4, event: 'Quidditch success' },
        { chapter: 7, value: 0.6, event: 'Overcomes jealousy' },
        { chapter: 10, value: 0.8, event: 'Shows true bravery' },
      ],
    },
  ],
};
