import type { ProcessedText } from '../../text/DramaticaProcessor';
import DramaticaModel from '../DramaticaModel';

describe('DramaticaModel', () => {
  let model: DramaticaModel;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    model = new DramaticaModel({
      modelName: 'test-model',
      batchSize: 16,
      maxSequenceLength: 256,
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
  });

  afterEach(() => {
    model.dispose();
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      const defaultModel = new DramaticaModel();
      expect(defaultModel['config'].modelName).toBe('bert-base-uncased');
      expect(defaultModel['config'].batchSize).toBe(32);
      expect(defaultModel['config'].maxSequenceLength).toBe(512);
    });

    it('should initialize with custom config', () => {
      expect(model['config'].modelName).toBe('test-model');
      expect(model['config'].batchSize).toBe(16);
      expect(model['config'].maxSequenceLength).toBe(256);
    });

    it('should initialize model components', async () => {
      await model.initialize();
      expect(model['isInitialized']).toBe(true);
      expect(model['modelCache'].has('transformer')).toBe(true);
      expect(model['modelCache'].has('character_classifier')).toBe(true);
      expect(model['modelCache'].has('theme_classifier')).toBe(true);
      expect(model['modelCache'].has('relationship_classifier')).toBe(true);
    });

    it('should not reinitialize if already initialized', async () => {
      await model.initialize();
      const initSpy = jest.spyOn(model as any, 'initializeTransformer');
      await model.initialize();
      expect(initSpy).not.toHaveBeenCalled();
    });
  });

  describe('analysis', () => {
    beforeEach(async () => {
      await model.initialize();
    });

    it('should analyze processed text', async () => {
      const result = await model.analyze(mockProcessedText);

      expect(result.characters).toBeDefined();
      expect(result.themes).toBeDefined();
      expect(result.relationships).toBeDefined();
      expect(result.embeddings).toBeDefined();

      expect(Array.isArray(result.characters)).toBe(true);
      expect(Array.isArray(result.themes)).toBe(true);
      expect(Array.isArray(result.relationships)).toBe(true);
      expect(Array.isArray(result.embeddings)).toBe(true);
    });

    it('should generate predictions with correct structure', async () => {
      const result = await model.analyze(mockProcessedText);

      result.characters.forEach(prediction => {
        expect(prediction).toHaveProperty('label');
        expect(prediction).toHaveProperty('confidence');
        expect(prediction).toHaveProperty('features');
        expect(prediction.confidence).toBeGreaterThanOrEqual(0);
        expect(prediction.confidence).toBeLessThanOrEqual(1);
        expect(Array.isArray(prediction.features)).toBe(true);
      });
    });

    it('should generate embeddings with correct dimensions', async () => {
      const result = await model.analyze(mockProcessedText);

      result.embeddings.forEach(embedding => {
        expect(embedding.length).toBe(768); // BERT base hidden size
        embedding.forEach(value => {
          expect(typeof value).toBe('number');
          expect(value).toBeGreaterThanOrEqual(-1);
          expect(value).toBeLessThanOrEqual(1);
        });
      });
    });

    it('should initialize automatically if not initialized', async () => {
      model.dispose();
      const result = await model.analyze(mockProcessedText);
      expect(result).toBeDefined();
      expect(model['isInitialized']).toBe(true);
    });
  });

  describe('training', () => {
    const mockTrainingData: ProcessedText[] = Array(10).fill(mockProcessedText);

    beforeEach(async () => {
      await model.initialize();
    });

    it('should train on provided data', async () => {
      const progressCallback = jest.fn();
      model.on('training_progress', progressCallback);

      await model.train(mockTrainingData);

      expect(progressCallback).toHaveBeenCalledTimes(model['config'].numEpochs);
      progressCallback.mock.calls.forEach(([progress]) => {
        expect(progress).toHaveProperty('epoch');
        expect(progress).toHaveProperty('trainLoss');
        expect(progress).toHaveProperty('valLoss');
        expect(progress).toHaveProperty('progress');
      });
    });

    it('should split data correctly', () => {
      const { trainSet, valSet } = model['splitData'](mockTrainingData);
      const expectedTrainSize = Math.floor(mockTrainingData.length * 0.8); // 80% train

      expect(trainSet.length).toBe(expectedTrainSize);
      expect(valSet.length).toBe(mockTrainingData.length - expectedTrainSize);
    });

    it('should handle empty training data', async () => {
      await expect(model.train([])).rejects.toThrow();
    });

    it('should initialize automatically if not initialized', async () => {
      model.dispose();
      const progressCallback = jest.fn();
      model.on('training_progress', progressCallback);

      await model.train(mockTrainingData);

      expect(model['isInitialized']).toBe(true);
      expect(progressCallback).toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('should handle initialization errors', async () => {
      jest.spyOn(model as any, 'initializeTransformer').mockRejectedValue(new Error('Init failed'));
      await expect(model.initialize()).rejects.toThrow('Init failed');
      expect(model['isInitialized']).toBe(false);
    });

    it('should handle analysis errors', async () => {
      await model.initialize();
      jest.spyOn(model as any, 'processBatch').mockRejectedValue(new Error('Analysis failed'));
      await expect(model.analyze(mockProcessedText)).rejects.toThrow('Analysis failed');
    });

    it('should handle training errors', async () => {
      await model.initialize();
      jest.spyOn(model as any, 'trainEpoch').mockRejectedValue(new Error('Training failed'));
      await expect(model.train([mockProcessedText])).rejects.toThrow('Training failed');
    });
  });

  describe('resource management', () => {
    it('should clean up resources on dispose', async () => {
      await model.initialize();
      expect(model['modelCache'].size).toBeGreaterThan(0);
      expect(model['isInitialized']).toBe(true);

      model.dispose();
      expect(model['modelCache'].size).toBe(0);
      expect(model['isInitialized']).toBe(false);
    });

    it('should handle multiple dispose calls', () => {
      model.dispose();
      expect(() => model.dispose()).not.toThrow();
    });
  });

  describe('model persistence', () => {
    it('should save model state', async () => {
      await model.initialize();
      await expect(model.save('test-model')).resolves.not.toThrow();
    });

    it('should load model state', async () => {
      await expect(model.load('test-model')).resolves.not.toThrow();
    });
  });
});
