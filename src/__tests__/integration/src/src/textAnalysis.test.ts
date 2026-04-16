import fs from 'fs';
import path from 'path';
import { Worker } from 'worker_threads';
import { AnalysisType, AnalysisResult } from '@/types/analysis';
import { cacheService } from '@/services/cacheService';

describe('Text Analysis System', () => {
  let prologueText: string;
  let worker: Worker;

  beforeAll(async () => {
    prologueText = await fs.promises.readFile(
      path.join(process.cwd(), 'test-data', 'prologue.txt'),
      'utf-8'
    );
    worker = new Worker(path.join(process.cwd(), 'src/workers/textAnalyzer.worker.ts'));
  });

  beforeEach(async () => {
    await cacheService.clear();
  });

  afterAll(async () => {
    await cacheService.clear();
    worker.terminate();
  });

  const analyze = async (type: AnalysisType, options = {}): Promise<AnalysisResult> => {
    return new Promise((resolve, reject) => {
      worker.once('message', (response) => {
        if (response.success) {
          resolve(response.result);
        } else {
          reject(new Error(response.error));
        }
      });

      worker.postMessage({ text: prologueText, type, options });
    });
  };

  describe('Structure Analysis', () => {
    it('should analyze text structure correctly', async () => {
      const result = await analyze('structure');
      expect(result.type).toBe('structure');
      expect(result.data).toMatchObject({
        sentences: expect.any(Number),
        words: expect.any(Number),
        paragraphs: expect.any(Number),
        averageSentenceLength: expect.any(Number),
        averageParagraphLength: expect.any(Number)
      });
      expect(result.data.paragraphs).toBeGreaterThan(0);
      expect(result.data.sentences).toBeGreaterThan(result.data.paragraphs);
    });

    it('should use cache for repeated analysis', async () => {
      const firstResult = await analyze('structure');
      const secondResult = await analyze('structure');
      expect(secondResult).toEqual(firstResult);
    });
  });

  describe('Vocabulary Analysis', () => {
    it('should analyze vocabulary correctly', async () => {
      const result = await analyze('vocabulary');
      expect(result.type).toBe('vocabulary');
      expect(result.data).toMatchObject({
        uniqueWords: expect.any(Number),
        totalWords: expect.any(Number),
        wordFrequency: expect.any(Object),
        complexWords: expect.any(Array),
        readabilityScore: expect.any(Number)
      });
      expect(result.data.uniqueWords).toBeLessThanOrEqual(result.data.totalWords);
      expect(Object.keys(result.data.wordFrequency).length).toBe(result.data.uniqueWords);
    });
  });

  describe('Character Analysis', () => {
    it('should detect characters correctly', async () => {
      const result = await analyze('character');
      expect(result.type).toBe('character');
      expect(result.data).toMatchObject({
        characters: expect.any(Array),
        relationships: expect.any(Array),
        mainCharacters: expect.any(Array),
        supportingCharacters: expect.any(Array)
      });
      expect(result.data.characters.length).toBeGreaterThan(0);
      expect(result.data.characters[0]).toMatchObject({
        name: expect.any(String),
        mentions: expect.any(Number),
        significance: expect.any(Number)
      });
    });
  });

  describe('Relationship Analysis', () => {
    it('should analyze character relationships', async () => {
      const result = await analyze('relationship');
      expect(result.type).toBe('relationship');
      expect(Array.isArray(result.data)).toBe(true);
      if (result.data.length > 0) {
        expect(result.data[0]).toMatchObject({
          source: expect.any(String),
          target: expect.any(String),
          type: expect.any(String),
          strength: expect.any(Number),
          interactions: expect.any(Number)
        });
      }
    });
  });

  describe('Trait Analysis', () => {
    it('should analyze character traits', async () => {
      // First get a character name from character analysis
      const charResult = await analyze('character');
      const characterName = charResult.data.mainCharacters[0];

      const result = await analyze('trait', { characterName });
      expect(result.type).toBe('trait');
      expect(result.data).toMatchObject({
        character: characterName,
        traits: expect.any(Array)
      });
      if (result.data.traits.length > 0) {
        expect(result.data.traits[0]).toMatchObject({
          name: expect.any(String),
          confidence: expect.any(Number),
          evidence: expect.any(Array)
        });
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid analysis type', async () => {
      await expect(analyze('invalid' as AnalysisType))
        .rejects
        .toThrow('Unsupported analysis type: invalid');
    });

    it('should handle empty text gracefully', async () => {
      const emptyAnalyze = async (type: AnalysisType): Promise<AnalysisResult> => {
        return new Promise((resolve, reject) => {
          worker.once('message', (response) => {
            if (response.success) {
              resolve(response.result);
            } else {
              reject(new Error(response.error));
            }
          });

          worker.postMessage({ text: '', type });
        });
      };

      const result = await emptyAnalyze('structure');
      expect(result.data.sentences).toBe(0);
      expect(result.data.words).toBe(0);
      expect(result.data.paragraphs).toBe(0);
    });
  });
}); 