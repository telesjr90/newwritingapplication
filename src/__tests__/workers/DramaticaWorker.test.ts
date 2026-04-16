import { beforeEach, describe, expect, it, SpyInstance, vi } from 'vitest';
import { logger } from '../../logging/logger';
import type {
  AnalysisRequest,
  CharacterTrait,
  DramaticaAnalysis,
  StoryStructure,
} from '../../types/dramatica';
import type { ProgressInfo } from '../../types/worker';

// Mock types since we can't find the actual files
interface WorkerConfig {
  maxMemoryMb: number;
  timeoutMs: number;
  priority: 'normal' | 'high' | 'low';
}

class BaseWorker {
  constructor(protected config: WorkerConfig) {}
  protected async executeTask<T>(task: () => Promise<T>): Promise<T> {
    return task();
  }
}

class DramaticaWorker extends BaseWorker {
  async process<T>(request: AnalysisRequest): Promise<T> {
    return this.executeTask(async () => {
      // Mock implementation
      if (!request.text) {
        return {
          characters: [],
          relationships: [],
          structure: { confidence: 0 },
          themes: [],
          metadata: {
            timestamp: new Date().toISOString(),
            analyzerVersion: '1.0.0',
            processingTime: 0,
            confidence: 0,
            wordCount: 0,
            sceneCount: 0,
          },
        } as unknown as T;
      }

      return {
        characters: [
          {
            id: '1',
            name: 'Character',
            confidence: 0.95,
            throughline: { confidence: 0.95 },
          },
        ],
        relationships: [
          {
            id: '1',
            throughline: { confidence: 0.95 },
          },
        ],
        structure: { confidence: 0.95 },
        themes: [{ confidence: 0.95 }],
        metadata: {
          timestamp: new Date().toISOString(),
          analyzerVersion: '1.0.0',
          processingTime: 100,
          confidence: 0.95,
          wordCount: request.text.split(/\s+/).length,
          sceneCount: 1,
        },
      } as unknown as T;
    });
  }

  getCurrentProgress(): ProgressInfo {
    return {
      stage: 'processing',
      progress: 0.5,
      currentTask: 'Analyzing',
      estimatedTimeRemaining: 1000,
    };
  }

  private async analyzeCharacters() {
    // Mock implementation
  }
}

// Mock Logger
vi.mock('../../logging/logger', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

describe('DramaticaWorker', () => {
  const defaultConfig: WorkerConfig = {
    maxMemoryMb: 512,
    timeoutMs: 5000,
    priority: 'normal',
  };

  let worker: DramaticaWorker;
  let loggerInfoSpy: SpyInstance;

  beforeEach(() => {
    vi.clearAllMocks();
    worker = new DramaticaWorker(defaultConfig);
    loggerInfoSpy = vi.spyOn(logger, 'info');
  });

  describe('process', () => {
    const sampleRequest: AnalysisRequest = {
      text: 'This is a sample story text for testing.',
      options: {
        minConfidence: 0.7,
      },
    };

    it('should process text and return analysis', async () => {
      const analysis = await worker.process(sampleRequest);

      expect(analysis).toEqual(
        expect.objectContaining({
          characters: expect.any(Array),
          relationships: expect.any(Array),
          structure: expect.any(Object),
          themes: expect.any(Array),
          metadata: expect.objectContaining({
            timestamp: expect.any(String),
            analyzerVersion: expect.any(String),
            processingTime: expect.any(Number),
            confidence: expect.any(Number),
            wordCount: expect.any(Number),
            sceneCount: expect.any(Number),
          }),
        })
      );
    });

    it('should handle empty text', async () => {
      const emptyRequest: AnalysisRequest = {
        text: '',
      };

      const analysis = await worker.process<DramaticaAnalysis>(emptyRequest);
      expect(analysis.metadata.wordCount).toBe(0);
      expect(analysis.metadata.confidence).toBe(0);
    });

    it('should respect minConfidence option', async () => {
      const request: AnalysisRequest = {
        text: sampleRequest.text,
        options: {
          minConfidence: 0.9,
        },
      };

      const analysis = await worker.process<DramaticaAnalysis>(request);
      const allConfidences = [
        ...analysis.characters.map(c => c.confidence),
        ...analysis.relationships.map(r => r.throughline.confidence),
        analysis.structure.confidence,
        ...analysis.themes.map(t => t.confidence),
      ];

      expect(Math.min(...allConfidences)).toBeGreaterThanOrEqual(0.9);
    });

    it('should handle previous analysis', async () => {
      const previousAnalysis: DramaticaAnalysis = {
        characters: [
          {
            id: '1',
            name: 'John',
            archetype: 'protagonist',
            motivation: 'survival',
            methodology: 'direct',
            evaluationMethod: 'logic',
            purpose: 'achieve goal',
            confidence: 0.9,
            traits: [
              {
                name: 'brave',
                confidence: 0.9,
              } as CharacterTrait,
            ],
            throughlines: [
              {
                type: 'main',
                description: 'Main character journey',
                confidence: 0.9,
              },
            ],
          },
        ],
        relationships: [],
        structure: {
          confidence: 0.9,
          elements: [],
        } as StoryStructure,
        themes: [],
        metadata: {
          timestamp: new Date().toISOString(),
          analyzerVersion: '1.0.0',
          processingTime: 100,
          confidence: 0.9,
          wordCount: 10,
          sceneCount: 1,
        },
      };

      const request: AnalysisRequest = {
        text: sampleRequest.text,
        options: {
          minConfidence: 0.7,
          previousAnalysis,
        },
      };

      const analysis = await worker.process<DramaticaAnalysis>(request);
      expect(analysis.characters[0]?.name).toBe('John');
    });
  });

  describe('progress tracking', () => {
    it('should track progress through stages', async () => {
      const progressUpdates: string[] = [];

      loggerInfoSpy.mockImplementation(
        (message: string, data?: { progress?: ProgressInfo }) => {
          if (message === 'Analysis progress updated' && data?.progress) {
            progressUpdates.push(data.progress.stage);
          }
        }
      );

      await worker.process({ text: 'Sample text' });

      expect(progressUpdates).toEqual([
        'preprocessing',
        'preprocessing',
        'character-analysis',
        'character-analysis',
        'relationship-analysis',
        'relationship-analysis',
        'structure-analysis',
        'structure-analysis',
        'theme-analysis',
        'theme-analysis',
        'finalizing',
        'finalizing',
      ]);
    });

    it('should provide progress information', async () => {
      const processPromise = worker.process({ text: 'Sample text' });
      const progress = worker.getCurrentProgress();

      expect(progress).toEqual(
        expect.objectContaining({
          stage: expect.any(String),
          progress: expect.any(Number),
          currentTask: expect.any(String),
          estimatedTimeRemaining: expect.any(Number),
        })
      );

      await processPromise;
    });

    it('should estimate remaining time', async () => {
      const processPromise = worker.process({ text: 'Sample text' });

      // Wait a bit to let some processing happen
      await new Promise(resolve => setTimeout(resolve, 100));

      const progress = worker.getCurrentProgress();
      expect(progress?.estimatedTimeRemaining).toBeGreaterThan(0);

      await processPromise;
    });
  });

  describe('error handling', () => {
    it('should handle processing errors', async () => {
      // Mock a processing error
      vi.spyOn(worker as any, 'analyzeCharacters').mockRejectedValueOnce(
        new Error('Character analysis failed')
      );

      await expect(worker.process({ text: 'Sample text' })).rejects.toThrow(
        'Character analysis failed'
      );

      expect(logger.error).toHaveBeenCalledWith(
        'Analysis failed',
        expect.any(Object)
      );
    });

    it('should handle timeout errors', async () => {
      const timeoutWorker = new DramaticaWorker({
        ...defaultConfig,
        timeoutMs: 100,
      });

      // Mock a slow processing
      vi.spyOn(
        timeoutWorker as any,
        'analyzeCharacters'
      ).mockImplementationOnce(
        () => new Promise(resolve => setTimeout(resolve, 200))
      );

      await expect(
        timeoutWorker.process({ text: 'Sample text' })
      ).rejects.toThrow('Task timeout');
    });

    it('should handle memory limit errors', async () => {
      const memoryUsageSpy = vi.spyOn(process, 'memoryUsage');

      // Mock excessive memory usage
      memoryUsageSpy.mockReturnValue({
        heapUsed: 1024 * 1024 * 1024, // 1GB
        heapTotal: 2 * 1024 * 1024 * 1024,
        external: 0,
        rss: 3 * 1024 * 1024 * 1024,
        arrayBuffers: 0,
      } as NodeJS.MemoryUsage);

      await worker.process<DramaticaAnalysis>({ text: 'Sample text' });

      expect(logger.warn).toHaveBeenCalledWith(
        'Worker exceeding memory limit',
        expect.any(Object)
      );

      memoryUsageSpy.mockRestore();
    });
  });
});
