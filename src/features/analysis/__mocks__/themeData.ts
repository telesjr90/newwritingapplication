import { AnalysisStatus, AnalysisType, ThemeAnalysisResult } from '@/features/analysis/__mocks__/types';

export const mockThemeData: ThemeAnalysisResult = {
  id: 'analysis-2',
  type: AnalysisType.Theme,
  status: AnalysisStatus.Completed,
  createdAt: '2024-01-25T12:00:00Z',
  updatedAt: '2024-01-25T12:05:00Z',
  metadata: {},
  themes: [
    {
      id: 'theme1',
      name: 'Love and Sacrifice',
      description: 'The power of love and willingness to sacrifice for others',
      occurrences: [
        {
          chapter: 1,
          context: "Lily's sacrifice to protect Harry",
          strength: 0.9,
        },
        {
          chapter: 4,
          context: "Harry's willingness to help others despite danger",
          strength: 0.7,
        },
        {
          chapter: 7,
          context: "Ron's sacrifice in the chess game",
          strength: 0.8,
        },
      ],
    },
    {
      id: 'theme2',
      name: 'Good vs Evil',
      description: 'The eternal struggle between light and darkness',
      occurrences: [
        {
          chapter: 2,
          context: "Harry's first encounter with dark magic",
          strength: 0.6,
        },
        {
          chapter: 5,
          context: 'The contrast between houses at Hogwarts',
          strength: 0.5,
        },
        {
          chapter: 8,
          context: 'The final battle against evil forces',
          strength: 0.9,
        },
      ],
    },
    {
      id: 'theme3',
      name: 'Coming of Age',
      description: 'Growth and maturation through challenges',
      occurrences: [
        {
          chapter: 1,
          context: "Harry's introduction to the wizarding world",
          strength: 0.7,
        },
        {
          chapter: 6,
          context: 'Learning to face fears and overcome obstacles',
          strength: 0.8,
        },
        {
          chapter: 9,
          context: 'Taking responsibility for their actions',
          strength: 0.85,
        },
      ],
    },
  ],
  motifs: [
    {
      id: 'motif1',
      name: 'Magic Mirrors',
      occurrences: 5,
      contexts: [
        'Mirror of Erised',
        'Two-way mirrors',
        'Reflective surfaces showing truth',
      ],
    },
    {
      id: 'motif2',
      name: 'Prophecies',
      occurrences: 3,
      contexts: [
        'The initial prophecy about Harry',
        'Divination class predictions',
        'Department of Mysteries prophecies',
      ],
    },
    {
      id: 'motif3',
      name: 'Ancient Magic',
      occurrences: 4,
      contexts: [
        'Blood protection',
        'Love-based magic',
        'Ancient protective spells',
      ],
    },
  ],
  symbolism: [
    {
      id: 'symbol1',
      name: 'Lightning Scar',
      meaning: 'Mark of destiny and connection to evil',
      contexts: [
        'Symbol of survival',
        'Connection to Voldemort',
        'Mark of the chosen one',
      ],
    },
    {
      id: 'symbol2',
      name: 'Phoenix',
      meaning: 'Rebirth and renewal',
      contexts: [
        'Fawkes rising from ashes',
        'Symbol of the Order',
        'Hope in dark times',
      ],
    },
    {
      id: 'symbol3',
      name: 'Wands',
      meaning: 'Power and identity',
      contexts: [
        'Extension of the wizard',
        'Symbol of magical ability',
        'Connection between wizards',
      ],
    },
  ],
};
