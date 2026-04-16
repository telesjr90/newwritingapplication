import type {
  CharacterAnalysis,
  TextAnalysisResponse,
  ThemeAnalysis,
} from '@/types/text-analysis';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

// Mock response data
const mockAnalysisResponse: TextAnalysisResponse = {
  characters: [
    {
      name: 'Test Character',
      traits: ['brave', 'intelligent'],
      relationships: [{ target: 'Other Character', type: 'friend' }],
      arc: 'growth',
    },
  ],
  themes: [
    {
      name: 'Test Theme',
      occurrences: 5,
      contexts: ['chapter 1', 'chapter 3'],
      strength: 0.8,
    },
  ],
  structure: {
    complexity: 0.7,
    pacing: 0.6,
    coherence: 0.9,
  },
};

// API handlers
export const handlers = [
  // Text Analysis endpoint
  rest.post('/api/analyze', (req, res, ctx) => {
    if (process.env.DEBUG === 'true') {
      console.debug('Mock API called: /api/analyze', { body: req.body });
    }
    return res(ctx.status(200), ctx.json(mockAnalysisResponse));
  }),

  // Character Analysis endpoint
  rest.get('/api/characters/:id', (req, res, ctx) => {
    const { id } = req.params;
    const character: CharacterAnalysis = {
      name: `Character ${id}`,
      traits: ['determined', 'complex'],
      relationships: [{ target: 'Supporting Character', type: 'mentor' }],
      arc: 'transformation',
    };
    return res(ctx.status(200), ctx.json(character));
  }),

  // Theme Analysis endpoint
  rest.get('/api/themes/:id', (req, res, ctx) => {
    const { id } = req.params;
    const theme: ThemeAnalysis = {
      name: `Theme ${id}`,
      occurrences: 3,
      contexts: ['introduction', 'climax'],
      strength: 0.75,
    };
    return res(ctx.status(200), ctx.json(theme));
  }),

  // Error handling example
  rest.get('/api/error-test', (_req, res, ctx) => {
    return res(ctx.status(500), ctx.json({ error: 'Internal Server Error' }));
  }),
];

// Create the test server
export const server = setupServer(...handlers);
