import type { ProcessedText } from '../../text/DramaticaProcessor';
import { dramaticaModel } from '../DramaticaModel';
import ModelTrainingService from '../ModelTrainingService';

// Mock DramaticaModel
jest.mock('../DramaticaModel', () => ({
  dramaticaModel: {
    initialize: jest.fn(),
    save: jest.fn(),
  },
}));

describe('ModelTrainingService', () => {
  let service: ModelTrainingService;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    service = new ModelTrainingService({
      epochs: 5,
      batchSize: 16,
      learningRate: 1e-4,
      checkpointInterval: 2,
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
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      const defaultService = new ModelTrainingService();
      expect(defaultService['config'].epochs).toBe(10);
      expect(defaultService['config'].batchSize).toBe(32);
      expect(defaultService['config'].learningRate).toBe(2e-5);
      expect(defaultService['config'].validationSplit).toBe(0.2);
    });

    it('should initialize with custom config', () => {
      expect(service['config'].epochs).toBe(5);
      expect(service['config'].batchSize).toBe(16);
      expect(service['config'].learningRate).toBe(1e-4);
    });

    it('should update config', () => {
      service.updateConfig({ epochs: 20, learningRate: 3e-5 });
      expect(service['config'].epochs).toBe(20);
      expect(service['config'].learningRate).toBe(3e-5);
      expect(service['config'].batchSize).toBe(16); // Unchanged
    });
  });

  describe('training', () => {
    const mockTrainingData = Array(10).fill(mockProcessedText);

    it('should train model with provided data', async () => {
      const progressCallback = jest.fn();
      service.on('training_progress', progressCallback);

      const result = await service.trainModel(mockTrainingData);

      expect(dramaticaModel.initialize).toHaveBeenCalled();
      expect(progressCallback).toHaveBeenCalledTimes(5); // Number of epochs
      expect(result).toHaveProperty('accuracy');
      expect(result).toHaveProperty('f1Score');
    });

    it('should handle separate validation data', async () => {
      const validationData = Array(2).fill(mockProcessedText);
      const trainSpy = jest.spyOn(service as any, 'trainEpoch');
      const valSpy = jest.spyOn(service as any, 'validate');

      await service.trainModel(mockTrainingData, validationData);

      expect(trainSpy).toHaveBeenCalledWith(mockTrainingData);
      expect(valSpy).toHaveBeenCalledWith(validationData);
    });

    it('should save checkpoints at specified intervals', async () => {
      await service.trainModel(mockTrainingData);

      // With 5 epochs and checkpoint interval of 2, should save at epochs 2 and 4
      expect(dramaticaModel.save).toHaveBeenCalledTimes(2);
      expect(dramaticaModel.save).toHaveBeenCalledWith('checkpoint_epoch_2');
      expect(dramaticaModel.save).toHaveBeenCalledWith('checkpoint_epoch_4');
    });

    it('should prevent concurrent training sessions', async () => {
      // Start first training session
      const trainingPromise = service.trainModel(mockTrainingData);

      // Attempt to start second training session
      await expect(service.trainModel(mockTrainingData)).rejects.toThrow(
        'Training is already in progress'
      );

      await trainingPromise;
    });

    it('should implement early stopping', async () => {
      // Mock decreasing f1 scores to trigger early stopping
      let epochCount = 0;
      jest.spyOn(service as any, 'validate').mockImplementation(async () => ({
        loss: 0.5,
        accuracy: 0.8,
        precision: 0.75,
        recall: 0.7,
        f1Score: 0.8 - epochCount++ * 0.1, // Decreasing f1 score
      }));

      const progressCallback = jest.fn();
      service.on('training_progress', progressCallback);

      await service.trainModel(mockTrainingData);

      // Should stop after patience (3) epochs of decreasing scores
      expect(progressCallback).toHaveBeenCalledTimes(4); // Initial + 3 patience epochs
    });

    it('should stop training when requested', async () => {
      const progressCallback = jest.fn();
      service.on('training_progress', progressCallback);

      // Start training
      const trainingPromise = service.trainModel(mockTrainingData);

      // Stop training after first epoch
      setTimeout(() => {
        service.stopTraining();
      }, 100);

      await trainingPromise;

      expect(progressCallback.mock.calls.length).toBeLessThan(5);
    });
  });

  describe('fine-tuning', () => {
    const mockFineTuningConfig = {
      targetDomain: 'fantasy',
      layersToFreeze: ['embedding', 'encoder.0', 'encoder.1'],
      customLayers: [
        {
          type: 'dense',
          config: { units: 128, activation: 'relu' },
        },
      ],
      domainSpecificVocab: ['magic', 'dragon', 'quest'],
    };

    it('should fine-tune model with provided config', async () => {
      const fineTuneSpy = jest.spyOn(service as any, 'prepareFinetuning');
      const trainSpy = jest.spyOn(service, 'trainModel');

      await service.fineTuneModel([mockProcessedText], mockFineTuningConfig);

      expect(fineTuneSpy).toHaveBeenCalledWith(mockFineTuningConfig);
      expect(trainSpy).toHaveBeenCalledWith([mockProcessedText]);
    });

    it('should handle fine-tuning errors', async () => {
      jest
        .spyOn(service as any, 'prepareFinetuning')
        .mockRejectedValue(new Error('Fine-tuning preparation failed'));

      await expect(
        service.fineTuneModel([mockProcessedText], mockFineTuningConfig)
      ).rejects.toThrow('Fine-tuning preparation failed');
    });
  });

  describe('model evaluation', () => {
    it('should evaluate model on test data', async () => {
      const validateSpy = jest.spyOn(service as any, 'validate');
      const testData = [mockProcessedText];

      await service.evaluateModel(testData);

      expect(validateSpy).toHaveBeenCalledWith(testData);
    });

    it('should handle evaluation errors', async () => {
      jest.spyOn(service as any, 'validate').mockRejectedValue(new Error('Validation failed'));

      await expect(service.evaluateModel([mockProcessedText])).rejects.toThrow(
        'Model evaluation failed'
      );
    });
  });

  describe('training history', () => {
    it('should maintain training history', async () => {
      await service.trainModel([mockProcessedText]);
      const history = service.getTrainingHistory();

      expect(Array.isArray(history)).toBe(true);
      expect(history.length).toBe(5); // Number of epochs

      history.forEach(entry => {
        expect(entry).toHaveProperty('epoch');
        expect(entry).toHaveProperty('metrics');
        expect(entry).toHaveProperty('validationMetrics');
        expect(entry).toHaveProperty('timeElapsed');
        expect(entry).toHaveProperty('estimatedTimeRemaining');
      });
    });

    it('should return copy of training history', () => {
      const history1 = service.getTrainingHistory();
      const history2 = service.getTrainingHistory();

      expect(history1).not.toBe(history2); // Different array instances
      expect(history1).toEqual(history2); // But same content
    });
  });

  describe('utility methods', () => {
    it('should check training status', async () => {
      expect(service.isTrainingInProgress()).toBe(false);

      const trainingPromise = service.trainModel([mockProcessedText]);
      expect(service.isTrainingInProgress()).toBe(true);

      await trainingPromise;
      expect(service.isTrainingInProgress()).toBe(false);
    });

    it('should prepare datasets correctly', () => {
      const data = Array(100).fill(mockProcessedText);
      const { trainSet, valSet } = service['prepareDatasets'](data);

      expect(trainSet.length).toBe(80); // 80% training
      expect(valSet.length).toBe(20); // 20% validation
    });

    it('should handle custom validation split', () => {
      service.updateConfig({ validationSplit: 0.3 });
      const data = Array(100).fill(mockProcessedText);
      const { trainSet, valSet } = service['prepareDatasets'](data);

      expect(trainSet.length).toBe(70); // 70% training
      expect(valSet.length).toBe(30); // 30% validation
    });
  });
});
