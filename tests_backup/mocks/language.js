class MockGoogleCloudLanguage {
  constructor(config) {
    this.config = config;
  }

  async analyzeSentiment() {
    return {
      documentSentiment: {
        score: 0.5,
        magnitude: 0.8,
      },
      sentences: [
        {
          text: { content: 'Test sentence' },
          sentiment: { score: 0.5, magnitude: 0.8 },
        },
      ],
    };
  }

  async analyzeEntities() {
    return {
      entities: [
        {
          name: 'Test Entity',
          type: 'PERSON',
          salience: 0.8,
          mentions: [{ type: 'PROPER', text: { content: 'Test Entity' } }],
        },
      ],
    };
  }

  async analyzeSyntax() {
    return {
      tokens: [
        {
          text: { content: 'Test' },
          partOfSpeech: { tag: 'NOUN' },
          dependencyEdge: { label: 'NSUBJ' },
        },
      ],
    };
  }
}

export { MockGoogleCloudLanguage as GoogleCloudLanguage };
