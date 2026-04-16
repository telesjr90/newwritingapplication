import { vi } from 'vitest';

export class LanguageService {
  analyzeEntities = vi.fn().mockImplementation(async () => {
    return {
      entities: [
        {
          name: 'Test Entity',
          type: 'PERSON',
          salience: 0.8,
          mentions: [
            {
              text: { content: 'Test Entity', beginOffset: 0 },
              type: 'PROPER',
              sentiment: { magnitude: 0.8, score: 0.4 },
            },
          ],
          metadata: {},
          sentiment: { magnitude: 0.8, score: 0.4 },
        },
      ],
      language: 'en',
    };
  });

  analyzeSentiment = vi.fn().mockImplementation(async () => {
    return {
      documentSentiment: {
        magnitude: 0.8,
        score: 0.4,
      },
      language: 'en',
      sentences: [],
    };
  });

  analyzeEntitySentiment = vi.fn().mockImplementation(async () => {
    return {
      entities: [
        {
          name: 'Test Entity',
          type: 'PERSON',
          salience: 0.8,
          mentions: [
            {
              text: { content: 'Test Entity', beginOffset: 0 },
              type: 'PROPER',
              sentiment: { magnitude: 0.8, score: 0.4 },
            },
          ],
          metadata: {},
          sentiment: { magnitude: 0.8, score: 0.4 },
        },
      ],
      language: 'en',
    };
  });

  analyzeSyntax = vi.fn().mockImplementation(async () => {
    return {
      sentences: [
        {
          text: { content: 'Test sentence.', beginOffset: 0 },
          sentiment: { magnitude: 0.8, score: 0.4 },
        },
      ],
      tokens: [
        {
          text: { content: 'Test', beginOffset: 0 },
          partOfSpeech: { tag: 'NOUN' },
          dependencyEdge: { headTokenIndex: 1, label: 'NSUBJ' },
          lemma: 'test',
        },
      ],
      language: 'en',
    };
  });
}

export default new LanguageService();
