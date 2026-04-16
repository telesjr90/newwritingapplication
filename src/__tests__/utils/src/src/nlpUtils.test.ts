import { NLPUtils } from '../nlpUtils';
import { logger } from '../logger';

// Mock dependencies
jest.mock('../logger');

describe('NLPUtils', () => {
  let nlpUtils: NLPUtils;

  beforeEach(() => {
    jest.clearAllMocks();
    nlpUtils = new NLPUtils();
  });

  describe('cleanText', () => {
    it('should remove special characters', async () => {
      const text = 'Hello, @world! #test$';
      const cleaned = await nlpUtils.cleanText(text);
      expect(cleaned).toBe('hello, world! test');
    });

    it('should normalize whitespace', async () => {
      const text = 'Multiple    spaces\t\tand\ntabs';
      const cleaned = await nlpUtils.cleanText(text);
      expect(cleaned).toBe('multiple spaces and tabs');
    });

    it('should handle empty text', async () => {
      const text = '';
      const cleaned = await nlpUtils.cleanText(text);
      expect(cleaned).toBe('');
    });

    it('should handle text with only special characters', async () => {
      const text = '@#$%^&*';
      const cleaned = await nlpUtils.cleanText(text);
      expect(cleaned).toBe('');
    });
  });

  describe('extractDialogue', () => {
    it('should extract text within quotes', async () => {
      const text = 'He said "hello" and she replied "hi there"';
      const dialogue = await nlpUtils.extractDialogue(text);
      expect(dialogue).toContain('hello');
      expect(dialogue).toContain('hi there');
    });

    it('should include context around dialogue', async () => {
      const text = 'John walked in. He said "hello" to everyone.';
      const dialogue = await nlpUtils.extractDialogue(text);
      expect(dialogue).toContain('He said');
      expect(dialogue).toContain('to everyone');
    });

    it('should handle text without dialogue', async () => {
      const text = 'This text has no quotes';
      const dialogue = await nlpUtils.extractDialogue(text);
      expect(dialogue).toBe('');
    });

    it('should handle nested quotes', async () => {
      const text = 'He said "she told me \\"hello\\" yesterday"';
      const dialogue = await nlpUtils.extractDialogue(text);
      expect(dialogue).toContain('she told me "hello" yesterday');
    });
  });

  describe('findNamedEntities', () => {
    it('should detect person names', async () => {
      const text = 'John Smith met Sarah Johnson at the park.';
      const entities = await nlpUtils.findNamedEntities(text);
      
      expect(entities).toContainEqual(expect.objectContaining({
        text: 'John Smith',
        type: 'PERSON'
      }));
      expect(entities).toContainEqual(expect.objectContaining({
        text: 'Sarah Johnson',
        type: 'PERSON'
      }));
    });

    it('should include context for entities', async () => {
      const text = 'John walked into the room. Sarah greeted him warmly.';
      const entities = await nlpUtils.findNamedEntities(text);
      
      expect(entities[0].context).toContain('walked into');
      expect(entities[1].context).toContain('greeted him');
    });

    it('should calculate confidence scores', async () => {
      const text = 'Mr. John Smith is the CEO of Acme Corp.';
      const entities = await nlpUtils.findNamedEntities(text);
      
      expect(entities[0].confidence).toBeGreaterThan(0);
      expect(entities[0].confidence).toBeLessThanOrEqual(1);
    });

    it('should handle text without entities', async () => {
      const text = 'The sun was shining brightly.';
      const entities = await nlpUtils.findNamedEntities(text);
      expect(entities).toHaveLength(0);
    });
  });

  describe('findKeyPhrases', () => {
    it('should extract key phrases from text', async () => {
      const text = 'The quick brown fox jumped over the lazy dog.';
      const phrases = await nlpUtils.findKeyPhrases(text);
      
      expect(phrases.length).toBeGreaterThan(0);
      expect(phrases[0]).toHaveProperty('text');
      expect(phrases[0]).toHaveProperty('confidence');
    });

    it('should assign confidence scores to phrases', async () => {
      const text = 'Artificial intelligence is transforming the world.';
      const phrases = await nlpUtils.findKeyPhrases(text);
      
      expect(phrases[0].confidence).toBeGreaterThan(0);
      expect(phrases[0].confidence).toBeLessThanOrEqual(1);
    });

    it('should remove duplicate phrases', async () => {
      const text = 'The cat saw another cat. The cat was black.';
      const phrases = await nlpUtils.findKeyPhrases(text);
      
      const catPhrases = phrases.filter(p => p.text.includes('cat'));
      expect(catPhrases.length).toBe(1);
    });

    it('should handle short text', async () => {
      const text = 'Hello world';
      const phrases = await nlpUtils.findKeyPhrases(text);
      expect(phrases.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('analyzeSentiment', () => {
    it('should analyze sentiment of text', async () => {
      const text = 'I love this amazing product!';
      const results = await nlpUtils.analyzeSentiment(text);
      
      expect(results[0].score).toBeGreaterThan(0);
      expect(results[0].text).toBe(text);
    });

    it('should handle negative sentiment', async () => {
      const text = 'This is terrible and disappointing.';
      const results = await nlpUtils.analyzeSentiment(text);
      
      expect(results[0].score).toBeLessThan(0);
    });

    it('should handle neutral text', async () => {
      const text = 'The sky is blue.';
      const results = await nlpUtils.analyzeSentiment(text);
      
      expect(Math.abs(results[0].score)).toBeLessThan(0.2);
    });

    it('should analyze multiple sentences', async () => {
      const text = 'I love this. But I hate that.';
      const results = await nlpUtils.analyzeSentiment(text);
      
      expect(results).toHaveLength(2);
      expect(results[0].score).toBeGreaterThan(results[1].score);
    });
  });

  describe('classifyText', () => {
    it('should classify text into categories', async () => {
      const text = 'They fell in love at first sight.';
      const result = await nlpUtils.classifyText(text, {
        categories: ['romantic', 'friendly', 'hostile']
      });
      
      expect(result.category).toBe('romantic');
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should handle unknown categories', async () => {
      const text = 'Random text that doesnt fit any category.';
      const result = await nlpUtils.classifyText(text, {
        categories: ['romantic', 'friendly', 'hostile']
      });
      
      expect(result.confidence).toBeLessThan(0.5);
    });

    it('should handle empty categories array', async () => {
      const text = 'Some text';
      await expect(nlpUtils.classifyText(text, { categories: [] }))
        .rejects.toThrow();
    });
  });

  describe('calculateStringSimilarity', () => {
    it('should calculate similarity between similar strings', () => {
      const similarity = nlpUtils.calculateStringSimilarity('hello', 'helo');
      expect(similarity).toBeGreaterThan(0.8);
    });

    it('should calculate similarity between different strings', () => {
      const similarity = nlpUtils.calculateStringSimilarity('hello', 'goodbye');
      expect(similarity).toBeLessThan(0.5);
    });

    it('should handle identical strings', () => {
      const similarity = nlpUtils.calculateStringSimilarity('test', 'test');
      expect(similarity).toBe(1);
    });

    it('should handle empty strings', () => {
      const similarity = nlpUtils.calculateStringSimilarity('', '');
      expect(similarity).toBe(1);
    });
  });

  describe('calculateTextSimilarity', () => {
    it('should calculate similarity between similar texts', () => {
      const text1 = 'The quick brown fox jumps over the lazy dog';
      const text2 = 'The fast brown fox leaps over the sleepy dog';
      
      const similarity = nlpUtils.calculateTextSimilarity(text1, text2);
      expect(similarity).toBeGreaterThan(0.7);
    });

    it('should calculate similarity between different texts', () => {
      const text1 = 'The quick brown fox jumps over the lazy dog';
      const text2 = 'I love to eat pizza and pasta';
      
      const similarity = nlpUtils.calculateTextSimilarity(text1, text2);
      expect(similarity).toBeLessThan(0.3);
    });

    it('should handle identical texts', () => {
      const text = 'The quick brown fox';
      const similarity = nlpUtils.calculateTextSimilarity(text, text);
      expect(similarity).toBe(1);
    });

    it('should handle empty texts', () => {
      const similarity = nlpUtils.calculateTextSimilarity('', '');
      expect(similarity).toBe(0);
    });
  });
}); 