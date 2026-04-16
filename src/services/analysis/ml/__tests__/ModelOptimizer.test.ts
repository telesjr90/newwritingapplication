import type { ProcessedText } from '../../text/DramaticaProcessor';
import ModelOptimizer from '../ModelOptimizer';

describe('ModelOptimizer', () => {
  let optimizer: ModelOptimizer;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    optimizer = new ModelOptimizer({
      quantization: {
        enabled: true,
        precision: 'float16',
        calibrationSize: 500,
      },
      gradientAccumulation: {
        enabled: true,
        batchMultiplier: 2,
        updateInterval: 2,
      },
      memoryOptimization: {
        enabled: true,
        maxBatchMemory: 512 * 1024 * 1024, // 512MB
        prefetchSize: 1,
        cacheStrategy: 'lru',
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
    await optimizer.cleanup();
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      const defaultOptimizer = new ModelOptimizer();
      expect(defaultOptimizer['config'].quantization.enabled).toBe(false);
      expect(defaultOptimizer['config'].gradientAccumulation.enabled).toBe(false);
      expect(defaultOptimizer['config'].memoryOptimization.enabled).toBe(true);
      expect(defaultOptimizer['config'].distributedTraining.enabled).toBe(false);
    });

    it('should initialize with custom config', () => {
      expect(optimizer['config'].quantization.enabled).toBe(true);
      expect(optimizer['config'].quantization.precision).toBe('float16');
      expect(optimizer['config'].gradientAccumulation.batchMultiplier).toBe(2);
      expect(optimizer['config'].memoryOptimization.maxBatchMemory).toBe(512 * 1024 * 1024);
    });

    it('should update config', () => {
      optimizer.updateConfig({
        quantization: {
          enabled: false,
          precision: 'int8',
          calibrationSize: 1000,
        },
      });

      expect(optimizer['config'].quantization.enabled).toBe(false);
      expect(optimizer['config'].quantization.precision).toBe('int8');
      expect(optimizer['config'].quantization.calibrationSize).toBe(1000);
      expect(optimizer['config'].gradientAccumulation.enabled).toBe(true); // Unchanged
    });
  });

  describe('model optimization', () => {
    it('should optimize model with all optimizations enabled', async () => {
      const progressCallback = jest.fn();
      optimizer.on('optimization_progress', progressCallback);

      const metrics = await optimizer.optimizeModel();

      expect(metrics).toBeDefined();
      expect(metrics.memoryUsage).toBeDefined();
      expect(metrics.performance).toBeDefined();
      expect(metrics.accuracy).toBeDefined();

      // Should emit progress events for each optimization stage
      expect(progressCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          stage: 'quantization',
          message: expect.any(String),
          progress: expect.any(Number),
        })
      );
    });

    it('should skip disabled optimizations', async () => {
      optimizer.updateConfig({
        quantization: { enabled: false },
        gradientAccumulation: { enabled: false },
      });

      const progressCallback = jest.fn();
      optimizer.on('optimization_progress', progressCallback);

      await optimizer.optimizeModel();

      // Should not emit progress events for disabled optimizations
      expect(progressCallback).not.toHaveBeenCalledWith(
        expect.objectContaining({
          stage: 'quantization',
        })
      );
      expect(progressCallback).not.toHaveBeenCalledWith(
        expect.objectContaining({
          stage: 'gradient_accumulation',
        })
      );
    });

    it('should return cached metrics if already optimized', async () => {
      const firstMetrics = await optimizer.optimizeModel();
      const optimizeSpy = jest.spyOn(optimizer as any, 'collectBaselineMetrics');

      const secondMetrics = await optimizer.optimizeModel();

      expect(secondMetrics).toBe(firstMetrics);
      expect(optimizeSpy).not.toHaveBeenCalled();
    });

    it('should handle optimization errors', async () => {
      jest
        .spyOn(optimizer as any, 'applyQuantization')
        .mockRejectedValue(new Error('Quantization failed'));

      await expect(optimizer.optimizeModel()).rejects.toThrow('Quantization failed');
      expect(optimizer.isModelOptimized()).toBe(false);
    });
  });

  describe('quantization', () => {
    it('should apply quantization with correct precision', async () => {
      const quantizeSpy = jest.spyOn(optimizer as any, 'applyQuantization');
      await optimizer.optimizeModel();

      expect(quantizeSpy).toHaveBeenCalled();
      expect(optimizer['config'].quantization.precision).toBe('float16');
    });

    it('should calibrate quantization', async () => {
      const calibrateSpy = jest.spyOn(optimizer as any, 'calibrateQuantization');
      await optimizer.optimizeModel();

      expect(calibrateSpy).toHaveBeenCalled();
    });
  });

  describe('gradient accumulation', () => {
    it('should set up gradient accumulation with correct batch multiplier', async () => {
      const accumulationSpy = jest.spyOn(optimizer as any, 'setupGradientAccumulation');
      await optimizer.optimizeModel();

      expect(accumulationSpy).toHaveBeenCalled();
      expect(optimizer['config'].gradientAccumulation.batchMultiplier).toBe(2);
    });

    it('should configure update interval', async () => {
      const configureSpy = jest.spyOn(optimizer as any, 'configureGradientAccumulation');
      await optimizer.optimizeModel();

      expect(configureSpy).toHaveBeenCalled();
      expect(optimizer['config'].gradientAccumulation.updateInterval).toBe(2);
    });
  });

  describe('memory optimization', () => {
    it('should set up memory optimization with correct batch memory limit', async () => {
      const memorySpy = jest.spyOn(optimizer as any, 'optimizeMemoryUsage');
      await optimizer.optimizeModel();

      expect(memorySpy).toHaveBeenCalled();
      expect(optimizer['config'].memoryOptimization.maxBatchMemory).toBe(512 * 1024 * 1024);
    });

    it('should create data loader with prefetch', async () => {
      const loaderSpy = jest.spyOn(optimizer as any, 'createDataLoader');
      await optimizer.optimizeModel();

      expect(loaderSpy).toHaveBeenCalled();
      expect(optimizer['dataLoader']).toBeDefined();
    });

    it('should configure memory management', async () => {
      const managementSpy = jest.spyOn(optimizer as any, 'configureMemoryManagement');
      await optimizer.optimizeModel();

      expect(managementSpy).toHaveBeenCalled();
    });
  });

  describe('distributed training', () => {
    beforeEach(() => {
      optimizer.updateConfig({
        distributedTraining: {
          enabled: true,
          numWorkers: 2,
          strategy: 'data_parallel',
        },
      });
    });

    it('should set up distributed training with correct number of workers', async () => {
      const distributedSpy = jest.spyOn(optimizer as any, 'setupDistributedTraining');
      await optimizer.optimizeModel();

      expect(distributedSpy).toHaveBeenCalled();
      expect(optimizer['config'].distributedTraining.numWorkers).toBe(2);
    });

    it('should initialize workers', async () => {
      const workerSpy = jest.spyOn(optimizer as any, 'initializeWorkers');
      await optimizer.optimizeModel();

      expect(workerSpy).toHaveBeenCalled();
    });

    it('should configure distribution strategy', async () => {
      const strategySpy = jest.spyOn(optimizer as any, 'configureDistributionStrategy');
      await optimizer.optimizeModel();

      expect(strategySpy).toHaveBeenCalled();
      expect(optimizer['config'].distributedTraining.strategy).toBe('data_parallel');
    });
  });

  describe('metrics collection', () => {
    it('should collect baseline metrics', async () => {
      const baselineSpy = jest.spyOn(optimizer as any, 'collectBaselineMetrics');
      await optimizer.optimizeModel();

      expect(baselineSpy).toHaveBeenCalled();
    });

    it('should collect optimized metrics', async () => {
      const optimizedSpy = jest.spyOn(optimizer as any, 'collectOptimizedMetrics');
      await optimizer.optimizeModel();

      expect(optimizedSpy).toHaveBeenCalled();
    });

    it('should calculate final metrics', async () => {
      const calculateSpy = jest.spyOn(optimizer as any, 'calculateFinalMetrics');
      await optimizer.optimizeModel();

      expect(calculateSpy).toHaveBeenCalled();
    });

    it('should track accuracy loss', async () => {
      const metrics = await optimizer.optimizeModel();
      expect(metrics.accuracy.loss).toBeDefined();
      expect(metrics.accuracy.loss).toBeGreaterThanOrEqual(0);
    });
  });

  describe('utility methods', () => {
    it('should check optimization status', async () => {
      expect(optimizer.isModelOptimized()).toBe(false);

      await optimizer.optimizeModel();
      expect(optimizer.isModelOptimized()).toBe(true);

      optimizer.updateConfig({ quantization: { enabled: true } });
      expect(optimizer.isModelOptimized()).toBe(false);
    });

    it('should get optimization metrics', async () => {
      expect(await optimizer.getOptimizationMetrics()).toBeNull();

      await optimizer.optimizeModel();
      const metrics = await optimizer.getOptimizationMetrics();
      expect(metrics).toBeDefined();
      expect(metrics?.memoryUsage).toBeDefined();
      expect(metrics?.performance).toBeDefined();
      expect(metrics?.accuracy).toBeDefined();
    });

    it('should clean up resources', async () => {
      await optimizer.optimizeModel();
      await optimizer.cleanup();

      expect(optimizer['dataLoader']).toBeNull();
      expect(optimizer['metrics']).toBeNull();
      expect(optimizer.isModelOptimized()).toBe(false);
    });
  });
});
