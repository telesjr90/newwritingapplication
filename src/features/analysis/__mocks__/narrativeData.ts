import {
  AnalysisStatus,
  AnalysisType,
  NarrativeAnalysisResult,
} from '@/features/analysis/__mocks__/types';

export const mockNarrativeData: NarrativeAnalysisResult = {
  id: 'analysis-3',
  type: AnalysisType.Narrative,
  status: AnalysisStatus.Completed,
  createdAt: '2024-01-25T12:00:00Z',
  updatedAt: '2024-01-25T12:05:00Z',
  metadata: {},
  plotPoints: [
    {
      id: 'pp1',
      chapter: 1,
      type: 'setup',
      description: 'Harry discovers he is a wizard',
      significance: 0.9,
      characters: ['Harry Potter'],
      themes: ['Identity', 'Coming of Age'],
    },
    {
      id: 'pp2',
      chapter: 3,
      type: 'inciting_incident',
      description: 'The troll incident brings the trio together',
      significance: 0.8,
      characters: ['Harry Potter', 'Ron Weasley', 'Hermione Granger'],
      themes: ['Friendship', 'Bravery'],
    },
    {
      id: 'pp3',
      chapter: 7,
      type: 'rising_action',
      description: "Discovery of the Philosopher's Stone",
      significance: 0.85,
      characters: ['Harry Potter', 'Hermione Granger'],
      themes: ['Mystery', 'Adventure'],
    },
    {
      id: 'pp4',
      chapter: 10,
      type: 'climax',
      description: 'Confrontation with Quirrell/Voldemort',
      significance: 1.0,
      characters: ['Harry Potter', 'Voldemort'],
      themes: ['Good vs Evil', 'Sacrifice'],
    },
  ],
  storyArcs: [
    {
      id: 'arc1',
      name: "The Philosopher's Stone Quest",
      type: 'main',
      plotPoints: ['pp1', 'pp2', 'pp3', 'pp4'],
      resolution: {
        status: 'resolved',
        description: 'Harry prevents Voldemort from obtaining the stone',
      },
    },
    {
      id: 'arc2',
      name: 'Friendship Formation',
      type: 'subplot',
      plotPoints: ['pp2'],
      resolution: {
        status: 'resolved',
        description: 'The trio becomes inseparable friends',
      },
    },
  ],
  conflicts: [
    {
      id: 'conf1',
      type: 'external',
      description: 'Harry vs Voldemort/Quirrell',
      parties: ['Harry Potter', 'Voldemort'],
      intensity: 0.9,
      resolution: {
        chapter: 10,
        description: "Harry defeats Quirrell and prevents Voldemort's return",
        impact: 0.95,
      },
    },
    {
      id: 'conf2',
      type: 'interpersonal',
      description: 'Initial friction between Ron and Hermione',
      parties: ['Ron Weasley', 'Hermione Granger'],
      intensity: 0.6,
      resolution: {
        chapter: 3,
        description: 'They become friends after the troll incident',
        impact: 0.8,
      },
    },
    {
      id: 'conf3',
      type: 'internal',
      description: 'Harry struggling with his fame and destiny',
      parties: ['Harry Potter'],
      intensity: 0.7,
    },
  ],
  metrics: {
    coherence: 0.85,
    engagement: 0.9,
    complexity: 0.75,
    consistency: 0.88,
    pacing: {
      overall: 0.82,
      byChapter: [
        {
          chapter: 1,
          tempo: 0.6,
          tension: 0.4,
          events: ['Harry learns about Hogwarts', 'Diagon Alley visit'],
        },
        {
          chapter: 3,
          tempo: 0.7,
          tension: 0.8,
          events: ['Troll attack', 'Friendship formation'],
        },
        {
          chapter: 7,
          tempo: 0.8,
          tension: 0.7,
          events: ['Stone discovery', 'Mystery deepens'],
        },
        {
          chapter: 10,
          tempo: 0.9,
          tension: 1.0,
          events: ['Final confrontation', 'Stone protected'],
        },
      ],
    },
  },
};
