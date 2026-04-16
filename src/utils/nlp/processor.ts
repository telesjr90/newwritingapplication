import { LanguageServiceClient } from '@/utils/nlp/mocks/language';

export class NLPProcessor {
  private client: LanguageServiceClient;

  constructor() {
    this.client = new LanguageServiceClient();
  }

  async analyzeEntities(text: string) {
    const [result] = await this.client.analyzeEntities({
      document: {
        content: text,
        type: 'PLAIN_TEXT',
      },
    });
    return result.entities || [];
  }

  async analyzeSentiment(text: string) {
    const [result] = await this.client.analyzeSentiment({
      document: {
        content: text,
        type: 'PLAIN_TEXT',
      },
    });
    return result;
  }

  async analyzeEntitySentiment(text: string) {
    const [result] = await this.client.analyzeEntitySentiment({
      document: {
        content: text,
        type: 'PLAIN_TEXT',
      },
    });
    return result.entities || [];
  }

  async analyzeSyntax(text: string) {
    const [result] = await this.client.analyzeSyntax({
      document: {
        content: text,
        type: 'PLAIN_TEXT',
      },
    });
    return result;
  }
}
