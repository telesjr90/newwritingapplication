import type { ProcessedText } from '../../text/DramaticaProcessor';
import { dramaticaModel } from '../DramaticaModel';
import ModelEvaluator from '../ModelEvaluator';

// Mock DramaticaModel
jest.mock('../DramaticaModel', () => ({
  dramaticaModel: {
    initialize: jest.fn(),
    analyze: jest.fn(),
    train: jest.fn(),
    dispose: jest.fn(),
    updateConfig: jest.fn(),
    getState: jest.fn(),
    setState: jest.fn(),
  },
}));

describe('ModelEvaluator', () => {
  let evaluator: ModelEvaluator;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    evaluator = new ModelEvaluator({
      testSetSize: 500,
      crossValidationFolds: 3,
      confidenceThreshold: 0.7,
      errorAnalysis: {
        enabled: true,
        detailedBreakdown: true,
        failureCaseAnalysis: true,
      },
      interpretability: {
        enabled: true,
        methods: ['shap', 'lime'],
        numSamples: 50,
      },
      metrics: {
        accuracy: true,
        precision: true,
        recall: true,
        f1Score: true,
        roc: true,
        confusionMatrix: true,
      },
      abTesting: {
        enabled: true,
        variants: 2,
        testSize: 250,
      },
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

  afterEach(async () => {
    await evaluator.cleanup();
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      const defaultEvaluator = new ModelEvaluator();
      expect(defaultEvaluator['config'].testSetSize).toBe(1000);
      expect(defaultEvaluator['config'].crossValidationFolds).toBe(5);
      expect(defaultEvaluator['config'].confidenceThreshold).toBe(0.8);
    });

    it('should initialize with custom config', () => {
      expect(evaluator['config'].testSetSize).toBe(500);
      expect(evaluator['config'].crossValidationFolds).toBe(3);
      expect(evaluator['config'].confidenceThreshold).toBe(0.7);
    });

    it('should update config', () => {
      evaluator.updateConfig({
        testSetSize: 800,
        crossValidationFolds: 4,
        confidenceThreshold: 0.75,
      });

      expect(evaluator['config'].testSetSize).toBe(800);
      expect(evaluator['config'].crossValidationFolds).toBe(4);
      expect(evaluator['config'].confidenceThreshold).toBe(0.75);
    });
  });

  describe('model evaluation', () => {
    it('should evaluate model with all features enabled', async () => {
      const progressCallback = jest.fn();
      evaluator.on('evaluation_progress', progressCallback);

      const metrics = await evaluator.evaluateModel([mockProcessedText]);

      expect(metrics).toBeDefined();
      expect(metrics.overall).toBeDefined();
      expect(metrics.perClass).toBeDefined();
      expect(metrics.errorAnalysis).toBeDefined();
      expect(metrics.interpretability).toBeDefined();
    });

    it('should skip disabled features', async () => {
      evaluator.updateConfig({
        errorAnalysis: { enabled: false },
        interpretability: { enabled: false },
        abTesting: { enabled: false },
      });

      const metrics = await evaluator.evaluateModel([mockProcessedText]);

      expect(metrics.errorAnalysis).toBeUndefined();
      expect(metrics.interpretability).toBeUndefined();
      expect(metrics.abTest).toBeUndefined();
    });

    it('should prevent concurrent evaluations', async () => {
      const firstEvaluation = evaluator.evaluateModel([mockProcessedText]);
      const secondEvaluation = evaluator.evaluateModel([mockProcessedText]);

      await expect(secondEvaluation).rejects.toThrow('Evaluation is already in progress');
      await firstEvaluation;
    });

    it('should handle evaluation errors', async () => {
      jest
        .spyOn(evaluator as any, 'performCrossValidation')
        .mockRejectedValue(new Error('Cross-validation failed'));

      await expect(evaluator.evaluateModel([mockProcessedText])).rejects.toThrow(
        'Cross-validation failed'
      );
      expect(evaluator.isModelEvaluating()).toBe(false);
    });
  });

  describe('cross validation', () => {
    it('should perform cross-validation with correct folds', async () => {
      const cvSpy = jest.spyOn(evaluator as any, 'performCrossValidation');
      await evaluator.evaluateModel([mockProcessedText]);

      expect(cvSpy).toHaveBeenCalled();
      expect(evaluator['config'].crossValidationFolds).toBe(3);
    });

    it('should return overall metrics', async () => {
      const metrics = await evaluator.evaluateModel([mockProcessedText]);

      expect(metrics.overall.accuracy).toBeGreaterThan(0);
      expect(metrics.overall.precision).toBeGreaterThan(0);
      expect(metrics.overall.recall).toBeGreaterThan(0);
      expect(metrics.overall.f1Score).toBeGreaterThan(0);
    });
  });

  describe('error analysis', () => {
    it('should analyze errors when enabled', async () => {
      const analysisSpy = jest.spyOn(evaluator as any, 'analyzeErrors');
      await evaluator.evaluateModel([mockProcessedText]);

      expect(analysisSpy).toHaveBeenCalled();
    });

    it('should skip error analysis when disabled', async () => {
      evaluator.updateConfig({
        errorAnalysis: { enabled: false },
      });

      const analysisSpy = jest.spyOn(evaluator as any, 'analyzeErrors');
      const metrics = await evaluator.evaluateModel([mockProcessedText]);

      expect(analysisSpy).not.toHaveBeenCalled();
      expect(metrics.errorAnalysis).toBeUndefined();
    });
  });

  describe('interpretability', () => {
    it('should generate interpretability insights when enabled', async () => {
      const interpretabilitySpy = jest.spyOn(evaluator as any, 'generateInterpretability');
      await evaluator.evaluateModel([mockProcessedText]);

      expect(interpretabilitySpy).toHaveBeenCalled();
    });

    it('should skip interpretability when disabled', async () => {
      evaluator.updateConfig({
        interpretability: { enabled: false },
      });

      const interpretabilitySpy = jest.spyOn(evaluator as any, 'generateInterpretability');
      const metrics = await evaluator.evaluateModel([mockProcessedText]);

      expect(interpretabilitySpy).not.toHaveBeenCalled();
      expect(metrics.interpretability).toBeUndefined();
    });
  });

  describe('A/B testing', () => {
    beforeEach(() => {
      evaluator.updateConfig({
        abTesting: {
          enabled: true,
          variants: 2,
          testSize: 250,
        },
      });
    });

    it('should perform A/B testing when enabled', async () => {
      const abTestingSpy = jest.spyOn(evaluator as any, 'performABTesting');
      await evaluator.evaluateModel([mockProcessedText]);

      expect(abTestingSpy).toHaveBeenCalled();
    });

    it('should skip A/B testing when disabled', async () => {
      evaluator.updateConfig({
        abTesting: { enabled: false },
      });

      const abTestingSpy = jest.spyOn(evaluator as any, 'performABTesting');
      const metrics = await evaluator.evaluateModel([mockProcessedText]);

      expect(abTestingSpy).not.toHaveBeenCalled();
      expect(metrics.abTest).toBeUndefined();
    });
  });

  describe('utility methods', () => {
    it('should check evaluation status', async () => {
      expect(evaluator.isModelEvaluating()).toBe(false);

      const evaluationPromise = evaluator.evaluateModel([mockProcessedText]);
      expect(evaluator.isModelEvaluating()).toBe(true);

      await evaluationPromise;
      expect(evaluator.isModelEvaluating()).toBe(false);
    });

    it('should get evaluation metrics', async () => {
      expect(await evaluator.getEvaluationMetrics()).toBeNull();

      await evaluator.evaluateModel([mockProcessedText]);
      const metrics = await evaluator.getEvaluationMetrics();
      expect(metrics).toBeDefined();
      expect(metrics?.overall).toBeDefined();
      expect(metrics?.perClass).toBeDefined();
    });

    it('should clean up resources', async () => {
      await evaluator.evaluateModel([mockProcessedText]);
      await evaluator.cleanup();

      expect(evaluator['metrics']).toBeNull();
      expect(evaluator.isModelEvaluating()).toBe(false);
    });
  });

  describe('model initialization', () => {
    it('should initialize model with default variant', async () => {
      const initSpy = jest.spyOn(evaluator as any, 'initializeModel');
      await evaluator.evaluateModel([mockProcessedText]);

      expect(initSpy).toHaveBeenCalledWith('default');
      expect(dramaticaModel.initialize).toHaveBeenCalled();
      expect(dramaticaModel.updateConfig).toHaveBeenCalled();
    });

    it('should handle initialization errors', async () => {
      (dramaticaModel.initialize as jest.Mock).mockRejectedValue(new Error('Init failed'));
      const errorCallback = jest.fn();
      evaluator.on('model_error', errorCallback);

      await expect(evaluator.evaluateModel([mockProcessedText])).rejects.toThrow('Init failed');
      expect(errorCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          stage: 'initialization',
          variant: 'default',
        })
      );
    });

    it('should emit initialization events', async () => {
      const initCallback = jest.fn();
      evaluator.on('model_initialized', initCallback);

      await evaluator.evaluateModel([mockProcessedText]);

      expect(initCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: 'default',
          config: expect.any(Object),
        })
      );
    });
  });

  describe('model variants', () => {
    it('should initialize model variants based on config', () => {
      const variants = Array.from(evaluator['modelVariants'].keys());
      expect(variants).toContain('default');
      expect(variants).toContain('variant_2');
    });

    it('should generate different configurations for variants', () => {
      const variant1 = evaluator['modelVariants'].get('default');
      const variant2 = evaluator['modelVariants'].get('variant_2');

      expect(variant1).not.toEqual(variant2);
      expect(variant1?.hyperparameters).not.toEqual(variant2?.hyperparameters);
      expect(variant1?.architecture).not.toEqual(variant2?.architecture);
    });

    it('should handle variant switching', async () => {
      const saveSpy = jest.spyOn(evaluator as any, 'saveModelState');
      const restoreSpy = jest.spyOn(evaluator as any, 'restoreModelState');

      // Initialize with default variant
      await evaluator['initializeModel']('default');
      // Switch to another variant
      await evaluator['initializeModel']('variant_2');

      expect(saveSpy).toHaveBeenCalledWith('default');
      expect(dramaticaModel.updateConfig).toHaveBeenCalledTimes(2);
    });

    it('should throw error for unknown variant', async () => {
      await expect(evaluator['initializeModel']('unknown')).rejects.toThrow(
        'Unknown model variant'
      );
    });
  });

  describe('model state management', () => {
    it('should save and restore model state', async () => {
      const mockState = { weights: [1, 2, 3] };
      (dramaticaModel.getState as jest.Mock).mockResolvedValue(mockState);

      await evaluator['saveModelState']('default');
      expect(evaluator['modelState'].savedStates.get('default')).toEqual(mockState);

      await evaluator['restoreModelState']('default');
      expect(dramaticaModel.setState).toHaveBeenCalledWith(mockState);
    });

    it('should emit state management events', async () => {
      const saveCallback = jest.fn();
      const restoreCallback = jest.fn();
      evaluator.on('model_state_saved', saveCallback);
      evaluator.on('model_state_restored', restoreCallback);

      await evaluator['saveModelState']('default');
      await evaluator['restoreModelState']('default');

      expect(saveCallback).toHaveBeenCalled();
      expect(restoreCallback).toHaveBeenCalled();
    });

    it('should handle state management errors', async () => {
      (dramaticaModel.getState as jest.Mock).mockRejectedValue(new Error('State save failed'));
      const errorCallback = jest.fn();
      evaluator.on('model_error', errorCallback);

      await expect(evaluator['saveModelState']('default')).rejects.toThrow('State save failed');
      expect(errorCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          stage: 'state_saving',
          variant: 'default',
        })
      );
    });
  });

  describe('performance tracking', () => {
    it('should track model performance metrics', async () => {
      const performanceCallback = jest.fn();
      evaluator.on('model_performance_updated', performanceCallback);

      await evaluator['updateModelPerformance'](Date.now() - 1000, 32);

      expect(performanceCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: expect.any(String),
          performance: expect.objectContaining({
            inferenceTime: expect.any(Number),
            memoryUsage: expect.any(Number),
            batchSize: expect.any(Number),
          }),
        })
      );
    });

    it('should update performance metrics during evaluation', async () => {
      const performanceSpy = jest.spyOn(evaluator as any, 'updateModelPerformance');
      await evaluator.evaluateModel([mockProcessedText]);

      expect(performanceSpy).toHaveBeenCalled();
      expect(evaluator['modelState'].performance.batchSize).toBeGreaterThan(0);
    });
  });

  describe('cleanup', () => {
    it('should perform complete cleanup', async () => {
      const cleanupCallback = jest.fn();
      evaluator.on('cleanup_complete', cleanupCallback);

      await evaluator.cleanup();

      expect(dramaticaModel.dispose).toHaveBeenCalled();
      expect(evaluator['modelState'].isInitialized).toBe(false);
      expect(evaluator['modelState'].savedStates.size).toBe(0);
      expect(cleanupCallback).toHaveBeenCalled();
    });

    it('should save current state before cleanup', async () => {
      evaluator['modelState'].currentVariant = 'default';
      const saveSpy = jest.spyOn(evaluator as any, 'saveModelState');

      await evaluator.cleanup();

      expect(saveSpy).toHaveBeenCalledWith('default');
    });

    it('should handle cleanup errors', async () => {
      (dramaticaModel.dispose as jest.Mock).mockRejectedValue(new Error('Cleanup failed'));
      const errorCallback = jest.fn();
      evaluator.on('cleanup_error', errorCallback);

      await expect(evaluator.cleanup()).rejects.toThrow('Cleanup failed');
      expect(errorCallback).toHaveBeenCalled();
    });
  });
});
