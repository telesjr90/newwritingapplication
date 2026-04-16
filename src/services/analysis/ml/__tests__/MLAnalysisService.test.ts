import type { ProcessedText } from '../../text/DramaticaProcessor';
import { dramaticaModel } from '../DramaticaModel';
import MLAnalysisService from '../MLAnalysisService';

// Mock DramaticaModel
jest.mock('../DramaticaModel', () => ({
  dramaticaModel: {
    initialize: jest.fn(),
    analyze: jest.fn(),
    train: jest.fn(),
    save: jest.fn(),
    load: jest.fn(),
  },
}));

describe('MLAnalysisService', () => {
  let service: MLAnalysisService;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    service = new MLAnalysisService({
      useCache: true,
      enrichResults: true,
      confidenceThreshold: 0.6,
    });

    mockProcessedText = {
      elements: {
        characters: [
          { text: 'Hero', context: 'The main protagonist' },
          { text: 'Villain', context: 'The antagonist' },
        ],
        themes: [
          { text: 'Redemption', context: 'Theme of redemption' },
          { text: 'Justice', context: 'Theme of justice' },
        ],
        plotDynamics: [],
        storymind: [],
      },
      temporalFlow: {
        stages: [
          {
            text: 'The hero confronts the villain.',
            type: 'climax',
          },
        ],
      },
      metrics: {
        coherence: 0.8,
        tension: 0.7,
        pacing: 0.6,
      },
    } as ProcessedText;

    // Mock model output
    (dramaticaModel.analyze as jest.Mock).mockResolvedValue({
      characters: [
        {
          label: 'Hero',
          confidence: 0.8,
          features: Array(10).fill(0.5),
        },
        {
          label: 'Villain',
          confidence: 0.7,
          features: Array(10).fill(0.5),
        },
      ],
      themes: [
        {
          label: 'Redemption',
          confidence: 0.9,
          features: Array(10).fill(0.5),
        },
      ],
      relationships: [],
      embeddings: [Array(768).fill(0.1)],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    service.clearCache();
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      const defaultService = new MLAnalysisService();
      expect(defaultService['config'].useCache).toBe(true);
      expect(defaultService['config'].enrichResults).toBe(true);
      expect(defaultService['config'].confidenceThreshold).toBe(0.5);
      expect(defaultService['config'].batchProcessing).toBe(false);
    });

    it('should initialize with custom config', () => {
      expect(service['config'].confidenceThreshold).toBe(0.6);
    });
  });

  describe('analysis', () => {
    it('should analyze processed text', async () => {
      const result = await service.analyze(mockProcessedText);

      expect(dramaticaModel.initialize).toHaveBeenCalled();
      expect(dramaticaModel.analyze).toHaveBeenCalledWith(mockProcessedText);

      expect(result.characters).toBeDefined();
      expect(result.themes).toBeDefined();
      expect(result.metrics).toBeDefined();
    });

    it('should filter predictions based on confidence threshold', async () => {
      (dramaticaModel.analyze as jest.Mock).mockResolvedValue({
        characters: [
          { label: 'High', confidence: 0.8, features: [] },
          { label: 'Low', confidence: 0.4, features: [] },
        ],
        themes: [],
        relationships: [],
        embeddings: [],
      });

      const result = await service.analyze(mockProcessedText);
      expect(result.characters).toHaveLength(1);
      expect(result.characters[0].name).toBe('High');
    });

    it('should use cache when enabled', async () => {
      // First analysis
      const result1 = await service.analyze(mockProcessedText);

      // Second analysis of same text
      const result2 = await service.analyze(mockProcessedText);

      expect(dramaticaModel.analyze).toHaveBeenCalledTimes(1);
      expect(result2).toEqual(result1);
    });

    it('should bypass cache when disabled', async () => {
      service = new MLAnalysisService({ useCache: false });

      // Multiple analyses of same text
      await service.analyze(mockProcessedText);
      await service.analyze(mockProcessedText);

      expect(dramaticaModel.analyze).toHaveBeenCalledTimes(2);
    });

    it('should enrich results when configured', async () => {
      const enrichSpy = jest.spyOn(service as any, 'enrichAnalysisResults');
      await service.analyze(mockProcessedText);
      expect(enrichSpy).toHaveBeenCalled();
    });
  });

  describe('batch analysis', () => {
    const mockTexts = [mockProcessedText, mockProcessedText];

    it('should process texts sequentially when batch processing is disabled', async () => {
      const results = await service.analyzeBatch(mockTexts);

      expect(results).toHaveLength(2);
      expect(dramaticaModel.analyze).toHaveBeenCalledTimes(2);
    });

    it('should process texts in parallel when batch processing is enabled', async () => {
      service = new MLAnalysisService({ batchProcessing: true });
      const results = await service.analyzeBatch(mockTexts);

      expect(results).toHaveLength(2);
      expect(dramaticaModel.analyze).toHaveBeenCalledTimes(2);
      // In parallel processing, initialize should be called once
      expect(dramaticaModel.initialize).toHaveBeenCalledTimes(1);
    });

    it('should handle errors in batch processing', async () => {
      (dramaticaModel.analyze as jest.Mock).mockRejectedValueOnce(new Error('Analysis failed'));

      await expect(service.analyzeBatch(mockTexts)).rejects.toThrow('Analysis failed');
    });
  });

  describe('model training', () => {
    it('should train model with provided data', async () => {
      const trainingData = [mockProcessedText];
      await service.trainModel(trainingData);

      expect(dramaticaModel.train).toHaveBeenCalledWith(trainingData);
    });

    it('should handle training errors', async () => {
      (dramaticaModel.train as jest.Mock).mockRejectedValue(new Error('Training failed'));

      await expect(service.trainModel([mockProcessedText])).rejects.toThrow('Training failed');
    });
  });

  describe('model persistence', () => {
    it('should save model state', async () => {
      await service.saveModel('test-path');
      expect(dramaticaModel.save).toHaveBeenCalledWith('test-path');
    });

    it('should load model state', async () => {
      await service.loadModel('test-path');
      expect(dramaticaModel.load).toHaveBeenCalledWith('test-path');
    });

    it('should handle save errors', async () => {
      (dramaticaModel.save as jest.Mock).mockRejectedValue(new Error('Save failed'));
      await expect(service.saveModel('test-path')).rejects.toThrow('Save failed');
    });

    it('should handle load errors', async () => {
      (dramaticaModel.load as jest.Mock).mockRejectedValue(new Error('Load failed'));
      await expect(service.loadModel('test-path')).rejects.toThrow('Load failed');
    });
  });

  describe('cache management', () => {
    it('should generate consistent cache keys', () => {
      const key1 = service['generateCacheKey'](mockProcessedText);
      const key2 = service['generateCacheKey'](mockProcessedText);
      expect(key1).toBe(key2);
    });

    it('should clear cache', async () => {
      // Populate cache
      await service.analyze(mockProcessedText);
      expect(service['analysisCache'].size).toBe(1);

      // Clear cache
      service.clearCache();
      expect(service['analysisCache'].size).toBe(0);
    });
  });

  describe('result processing', () => {
    it('should process character predictions correctly', async () => {
      const result = await service.analyze(mockProcessedText);

      result.characters.forEach(character => {
        expect(character).toHaveProperty('name');
        expect(character).toHaveProperty('type');
        expect(character).toHaveProperty('confidence');
        expect(character).toHaveProperty('traits');
        expect(character).toHaveProperty('relationships');
      });
    });

    it('should process theme predictions correctly', async () => {
      const result = await service.analyze(mockProcessedText);

      result.themes.forEach(theme => {
        expect(theme).toHaveProperty('name');
        expect(theme).toHaveProperty('strength');
        expect(theme).toHaveProperty('variations');
        expect(theme).toHaveProperty('relatedCharacters');
      });
    });

    it('should calculate metrics correctly', async () => {
      const result = await service.analyze(mockProcessedText);

      expect(result.metrics).toHaveProperty('characterComplexity');
      expect(result.metrics).toHaveProperty('thematicDepth');
      expect(result.metrics).toHaveProperty('narrativeCoherence');

      expect(result.metrics.characterComplexity).toBeGreaterThanOrEqual(0);
      expect(result.metrics.characterComplexity).toBeLessThanOrEqual(1);
      expect(result.metrics.thematicDepth).toBeGreaterThanOrEqual(0);
      expect(result.metrics.thematicDepth).toBeLessThanOrEqual(1);
      expect(result.metrics.narrativeCoherence).toBeGreaterThanOrEqual(0);
      expect(result.metrics.narrativeCoherence).toBeLessThanOrEqual(1);
    });
  });
});
